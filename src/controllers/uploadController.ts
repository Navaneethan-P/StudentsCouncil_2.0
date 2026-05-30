import { Request, Response } from 'express';
// import { createClient } from '@supabase/supabase-js';

// const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);

export const uploadFile = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    const fileName = `${Date.now()}_${file.originalname}`;

    // MOCK SUPABASE UPLOAD
    /*
    const { data, error } = await supabase.storage
      .from('acet-uploads')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) throw error;
    
    const { data: { publicUrl } } = supabase.storage
      .from('acet-uploads')
      .getPublicUrl(fileName);
    */

    const mockPublicUrl = `https://mock-supabase.com/storage/v1/object/public/acet-uploads/${fileName}`;

    res.json({ url: mockPublicUrl });
  } catch (error) {
    res.status(500).json({ error: 'File upload failed' });
  }
};
