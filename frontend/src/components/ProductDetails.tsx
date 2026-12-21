import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { absoluteUrl, apiUrl, categoryLabel, idFromSlug, imageUrl, productPath, CONTACT, Item } from '../config';
import fallbackImage from '../assets/no-photo.webp';
import Seo from './Seo';

const ProductDetails: React.FC = () => {
    // New URLs are /san-pham/<name>-<id>; old /chi-tiet/<id> links still work.
    const { id: oldId, slug } = useParams<{ id?: string; slug?: string }>();
    const id = oldId ?? idFromSlug(slug);
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    // Show the product passed from the list right away, if there is one...
    const passed = state?.product as Item | undefined;
    const [product, setProduct] = useState<Item | null>(passed && String(passed.id) === id ? passed : null);
    const [loading, setLoading] = useState(!product);
    const [notFound, setNotFound] = useState(false);
    // Photo shown large; the gallery below switches it.
    const [selected, setSelected] = useState<string | null>(null);

    // ...and always load it from the API, so direct links and refreshes work too.
    useEffect(() => {
        let cancelled = false;
        setNotFound(false);
        if (!id) {
            setNotFound(true);
            setLoading(false);
            return;
        }
        axios
            .get(apiUrl(`/api/items/${id}`))
            .then((res) => {
                if (!cancelled) setProduct(res.data.item);
            })
            .catch(() => {
                if (!cancelled) {
                    setProduct(null);
                    setNotFound(true);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    // Keep one address per product: move old or misspelled URLs to the current one.
    useEffect(() => {
        if (product && String(product.id) === id) {
            const canonical = productPath(product);
            if (pathname !== canonical) navigate(canonical, { replace: true, state });
        }
    }, [product, id, pathname, navigate, state]);

    useEffect(() => {
        setSelected(null);
    }, [id]);

    if (loading) {
        return (
            <main className="min-h-[60vh] p-10 flex justify-center items-center bg-gray-100">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
            </main>
        );
    }

    if (!product || notFound) {
        return (
            <main className="min-h-[60vh] p-10 flex flex-col items-center justify-center bg-gray-100 gap-6">
                <Seo title="Không tìm thấy sản phẩm | Đại Lộc Phát" description="Sản phẩm không tồn tại hoặc đã ngừng kinh doanh." noindex />
                <h1 className="text-3xl font-bold">Không tìm thấy sản phẩm</h1>
                <Link to="/san-pham" className="text-blue-500 hover:underline">← Quay lại danh sách sản phẩm</Link>
            </main>
        );
    }

    const label = categoryLabel(product.category);
    const image = imageUrl(product.image);
    const gallery = [...new Set([product.image, ...(product.images ?? [])])].map(imageUrl);
    const shown = selected && gallery.includes(selected) ? selected : image;
    const text = product.description.trim().replace(/([^.!?])$/, '$1.');
    const description = `${product.name}${label ? ` – ${label}` : ''}. ${text} Phụ tùng xe tải chính hãng tại Đại Lộc Phát, Bình Chánh, TP.HCM. Gọi ${CONTACT.phone}.`;

    return (
        <main className="min-h-screen p-4 sm:p-10 bg-gray-100 flex flex-col items-center">
            <Seo
                title={`${product.name}${label ? ` – ${label}` : ''} | Đại Lộc Phát`}
                description={description}
                image={image}
                type="product"
                jsonLd={[
                    {
                        '@context': 'https://schema.org',
                        '@type': 'Product',
                        name: product.name,
                        description: product.description,
                        image: gallery.map(absoluteUrl),
                        sku: String(product.id),
                        category: label || undefined,
                        brand: { '@type': 'Brand', name: CONTACT.companyName },
                        url: absoluteUrl(productPath(product)),
                    },
                    {
                        '@context': 'https://schema.org',
                        '@type': 'BreadcrumbList',
                        itemListElement: [
                            { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: absoluteUrl('/') },
                            { '@type': 'ListItem', position: 2, name: 'Sản phẩm', item: absoluteUrl('/san-pham') },
                            { '@type': 'ListItem', position: 3, name: product.name, item: absoluteUrl(productPath(product)) },
                        ],
                    },
                ]}
            />
            <nav aria-label="Breadcrumb" className="w-full max-w-5xl mb-4 text-sm text-gray-600">
                <Link to="/" className="text-blue-500 hover:underline">Trang chủ</Link>
                {' / '}
                <Link to="/san-pham" className="text-blue-500 hover:underline">Sản phẩm</Link>
                {' / '}
                <span>{product.name}</span>
            </nav>
            <section className="flex flex-col sm:flex-row gap-6 sm:gap-10 w-full max-w-5xl">
                <div className="w-full sm:w-1/2">
                    <div className="relative aspect-square max-w-md mx-auto">
                        <img
                            src={shown}
                            alt={label ? `${product.name} – ${label}` : product.name}
                            className="w-full h-full object-contain rounded-lg shadow-lg bg-white"
                            onError={(e) => (e.currentTarget.src = fallbackImage)}
                        />
                    </div>
                    {gallery.length > 1 && (
                        <ul className="mt-4 max-w-md mx-auto grid grid-cols-5 gap-2" aria-label="Ảnh sản phẩm">
                            {gallery.map((src, i) => (
                                <li key={src}>
                                    <button
                                        type="button"
                                        onClick={() => setSelected(src)}
                                        aria-label={`Xem ảnh ${i + 1}`}
                                        className={`block w-full aspect-square rounded border-2 bg-white overflow-hidden cursor-pointer ${src === shown ? 'border-blue-500' : 'border-transparent hover:border-gray-300'}`}
                                    >
                                        <img
                                            src={src}
                                            alt={`${product.name} – ảnh ${i + 1}`}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-contain"
                                        />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="w-full sm:w-1/2 space-y-6">
                    <h1 className="text-2xl sm:text-3xl font-bold">{product.name}</h1>
                    {product.featured && (
                        <span className="inline-block bg-red-600 text-white text-sm font-semibold px-3 py-1 rounded">
                            Sản phẩm đặc biệt
                        </span>
                    )}
                    {product.category && (
                        <p className="text-gray-700">
                            <span className="font-semibold">Phân loại:</span> {label}
                        </p>
                    )}
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Mô tả</h2>
                        <p className="text-gray-600 whitespace-pre-line">{product.description}</p>
                    </div>
                    <Link
                        to="/lien-he"
                        className="inline-block bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Liên hệ báo giá
                    </Link>
                </div>
            </section>
        </main>
    );
};

export default ProductDetails;
