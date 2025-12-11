import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import ImageRecord from '@/lib/models/ImageRecord';

export async function GET() {
    try {
        await dbConnect();
        const records = await ImageRecord.find({}).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, data: records });
    } catch (error) {
        console.error('Error fetching history:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
