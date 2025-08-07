// storage-adapter-import-placeholder
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import Blog from './collections/Blog'
import Pages from './collections/Pages'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Webhook function to trigger frontend revalidation
async function triggerFrontendRevalidation(collection: string, doc: any, operation: string) {
  const frontendUrl = process.env.FRONTEND_URL; // Your frontend domain
  const secret = process.env.REVALIDATION_SECRET;
  
  if (!frontendUrl || !secret) {
    console.log('⚠️ Frontend URL or revalidation secret not configured');
    return;
  }

  try {
    const webhookUrl = `${frontendUrl}/api/revalidate?secret=${secret}`;
    
    console.log(`🔄 Triggering revalidation for ${collection}: ${doc.slug || doc.id}`);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        collection,
        doc,
        operation,
        timestamp: Date.now(),
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log(`✅ Frontend revalidation successful for ${collection}: ${doc.slug || doc.id}`);
      console.log(`📊 Revalidation result:`, result);
    } else {
      console.error(`❌ Frontend revalidation failed: ${response.status} - ${response.statusText}`);
    }
  } catch (error) {
    console.error('❌ Error triggering frontend revalidation:', error);
  }
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  
  collections: [
    Users, 
    Media,
    
    // Blog collection with webhook hooks
    {
      ...Blog,
      hooks: {
        ...Blog.hooks, // Preserve existing hooks if any
        afterChange: [
          ...(Blog.hooks?.afterChange || []), // Preserve existing afterChange hooks
          async ({ doc, operation }) => {
            await triggerFrontendRevalidation('blog', doc, operation);
          }
        ],
        afterDelete: [
          ...(Blog.hooks?.afterDelete || []), // Preserve existing afterDelete hooks
          async ({ doc }) => {
            await triggerFrontendRevalidation('blog', doc, 'delete');
          }
        ],
      },
    },
    
    // Pages collection with webhook hooks
    {
      ...Pages,
      hooks: {
        ...Pages.hooks, // Preserve existing hooks if any
        afterChange: [
          ...(Pages.hooks?.afterChange || []), // Preserve existing afterChange hooks
          async ({ doc, operation }) => {
            await triggerFrontendRevalidation('pages', doc, operation);
          }
        ],
        afterDelete: [
          ...(Pages.hooks?.afterDelete || []), // Preserve existing afterDelete hooks
          async ({ doc }) => {
            await triggerFrontendRevalidation('pages', doc, 'delete');
          }
        ],
      },
    }
  ],
  
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),
  sharp,
  plugins: [
    payloadCloudPlugin(),
    // storage-adapter-placeholder
  ],
})























// import { mongooseAdapter } from '@payloadcms/db-mongodb'
// import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
// import { lexicalEditor } from '@payloadcms/richtext-lexical'
// import path from 'path'
// import { buildConfig } from 'payload'
// import { fileURLToPath } from 'url'
// import sharp from 'sharp'

// import { Users } from './collections/Users'
// import { Media } from './collections/Media'
// import Blog from './collections/Blog'
// import Pages from './collections/Pages'

// const filename = fileURLToPath(import.meta.url)
// const dirname = path.dirname(filename)

// export default buildConfig({
//   admin: {
//     user: Users.slug,
//     importMap: {
//       baseDir: path.resolve(dirname),
//     },
//   },
//   collections: [Users, Media,Blog,Pages],
//   editor: lexicalEditor(),
//   secret: process.env.PAYLOAD_SECRET || '',
//   typescript: {
//     outputFile: path.resolve(dirname, 'payload-types.ts'),
//   },
//   db: mongooseAdapter({
//     url: process.env.DATABASE_URI || '',
//   }),
//   sharp,
//   plugins: [
//     payloadCloudPlugin(),
   
//   ],
// })
