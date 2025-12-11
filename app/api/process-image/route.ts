import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dbConnect from '@/lib/mongodb';
import ImageRecord from '@/lib/models/ImageRecord';
import fs from 'fs';
import path from 'path';
import { writeFile } from 'fs/promises';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('image') as File;
        const language = formData.get('language') as string || 'English';

        if (!file) {
            return NextResponse.json({ error: 'No image uploaded' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Save file locally
        const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
        const uploadDir = path.join(process.cwd(), 'public/uploads');

        // Ensure directory exists
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filepath = path.join(uploadDir, filename);
        await writeFile(filepath, buffer);

        const imageUrl = `/uploads/${filename}`;

        // Process with Gemini
        // Model can be configured via GEMINI_MODEL environment variable
        const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
        const model = genAI.getGenerativeModel({ model: modelName });

        const prompt = `Identify the main subject in this picture. Return the name of the subject in ${language}. 
    Return the response as a JSON object with the following structure:
    {
      "subject": "The name of the subject in ${language}",
      "language": "${language}"
    }
    Do not include markdown formatting like \`\`\`json. Just the raw JSON string.`;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: buffer.toString('base64'),
                    mimeType: file.type,
                },
            },
        ]);

        const responseText = result.response.text();
        console.log('Gemini Response:', responseText);

        let parsedResult;
        try {
            // Clean up markdown if present
            const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            parsedResult = JSON.parse(cleanedText);
        } catch (e) {
            console.error('Failed to parse JSON', e);
            // If parsing fails, treat the whole text as the subject if it's not empty
            parsedResult = { subject: responseText.trim(), language: language };
        }

        // Validate subject
        if (!parsedResult.subject) {
            parsedResult.subject = "Unknown Object";
        }

        // Save to DB
        await dbConnect();
        const record = await ImageRecord.create({
            imageUrl,
            subject: parsedResult.subject,
            language: parsedResult.language || language,
        });

        return NextResponse.json({ success: true, data: record });

    } catch (error: any) {
        console.error('Error processing image:', error);

        // Handle Rate Limiting with detailed information
        if (error.status === 429 || error.message?.includes('429') || error.message?.includes('Quota exceeded')) {
            // Extract retry delay from error message
            let retrySeconds = 60; // Default to 60 seconds
            const retryMatch = error.message?.match(/retry in (\d+(?:\.\d+)?)/i);
            if (retryMatch) {
                retrySeconds = Math.ceil(parseFloat(retryMatch[1]));
            }

            // Format retry time
            const minutes = Math.floor(retrySeconds / 60);
            const seconds = retrySeconds % 60;
            let retryMessage = '';
            if (minutes > 0) {
                retryMessage = `${minutes} minute${minutes > 1 ? 's' : ''}${seconds > 0 ? ` and ${seconds} second${seconds > 1 ? 's' : ''}` : ''}`;
            } else {
                retryMessage = `${seconds} second${seconds > 1 ? 's' : ''}`;
            }

            return NextResponse.json(
                {
                    error: `Rate limit exceeded. You've reached the free tier limit (20 requests per day). Please retry in ${retryMessage}.`,
                    retryAfter: retrySeconds,
                    details: 'Consider upgrading your API quota at https://ai.google.dev/gemini-api/docs/rate-limits'
                },
                {
                    status: 429,
                    headers: {
                        'Retry-After': retrySeconds.toString()
                    }
                }
            );
        }

        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
