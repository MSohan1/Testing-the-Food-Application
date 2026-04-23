import type { Metadata } from 'next';
import { productsApi } from '@/lib/api';
import { ProductDetail } from '@/components/shop/ProductDetail';
import { notFound } from 'next/navigation';

interface PageProps {
  params: { slug: string };
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await productsApi.get(params.slug);
  if (!product) return { title: 'Product not found' };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const product = await productsApi.get(params.slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
