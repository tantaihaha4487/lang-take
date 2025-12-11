import mongoose from 'mongoose';

export interface IImageRecord extends mongoose.Document {
    imageUrl: string;
    subject: string;
    language: string;
    createdAt: Date;
}

const ImageRecordSchema = new mongoose.Schema<IImageRecord>({
    imageUrl: {
        type: String,
        required: [true, 'Please provide an image URL'],
    },
    subject: {
        type: String,
        required: [true, 'Please provide the subject name'],
    },
    language: {
        type: String,
        required: [true, 'Please provide the language'],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.ImageRecord ||
    mongoose.model<IImageRecord>('ImageRecord', ImageRecordSchema);
