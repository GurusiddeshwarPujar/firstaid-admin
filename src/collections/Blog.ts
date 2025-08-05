import { CollectionConfig } from 'payload';

const Blog: CollectionConfig = {
  slug: 'blog',
  access: {
    read: () => true, // ✅ Allow public read access
  },
  admin: { useAsTitle: 'title' },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media', // 👈 This refers to the Media collection
      required: false,
    },
    {
      name: 'content',
      type: 'richText',
    },
    {
      name: 'publishedAt',
      type: 'date',
    },
  ],
};

export default Blog;
