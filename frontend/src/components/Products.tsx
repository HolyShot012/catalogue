import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { apiUrl, imageUrl, productPath, categoryLabel, ALL_CATEGORIES, Item } from '../config';
import fallbackImage from '../assets/no-photo.webp';
import Seo from './Seo';

const Products: React.FC = () => {
    const [products, setProducts] = useState<Item[]>([]);
    const [offset, setOffset] = useState<number>(0);
    const [limit] = useState<number>(10);
    const [total, setTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedCategories, setSelectedCategories] = useState<string[]>(['All']); // Default to "All"

    const [categoryList, setCategoryList] = useState<string[]>([]);
    const categories = [ALL_CATEGORIES, ...categoryList];

    useEffect(() => {
        axios
            .get(apiUrl('/api/categories'))
            .then((res) => setCategoryList(res.data.data ?? []))
            .catch((err) => console.error('API Error:', err));
    }, []);

    useEffect(() => {
        setLoading(true);
        setError(null);

        let url = apiUrl(`/api/items?offset=${offset}&limit=${limit}`);
        if (selectedCategories.length > 0 && !selectedCategories.includes('All')) {
            const categoryParams = selectedCategories
                .filter(cat => cat !== 'All')
                .map(cat => `category=${encodeURIComponent(cat)}`)
                .join('&');
            if (categoryParams) url += `&${categoryParams}`;
        }

        axios
            .get(url)
            .then((res) => {
                setTotal(res.data.total);
                setProducts(res.data.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('API Error:', err);
                setError('Failed to fetch products');
                setLoading(false);
            });
    }, [offset, limit, selectedCategories]);

    const handleCategoryChange = (category: string) => {
        setSelectedCategories((prev) => {
            if (category === 'All') {
                return prev.includes('All') ? [] : ['All'];
            }
            const newCategories = prev.includes(category)
                ? prev.filter((c) => c !== category)
                : [...prev.filter((c) => c !== 'All'), category];
            // Auto-select "All" if all categories are selected
            const allSelected = categoryList.length > 0 && categoryList.every(cat => newCategories.includes(cat));
            return allSelected ? ['All'] : newCategories;
        });
        setOffset(0); // Reset offset when category changes
    };

    return (
        <main className="h-full p-4 sm:p-10 flex flex-col items-center justify-center bg-gray-100">
            <Seo
                title="Xi lanh, piston, séc măng xe tải – Sản phẩm | Đại Lộc Phát"
                description="Danh mục phụ tùng động cơ xe tải tại Đại Lộc Phát: xi lanh (sơ mi), bộ hơi, piston, séc măng, miểng dên, trục cam, trục cơ, ron bộ, sinh hàn, valve và git cho xe tải Trung Quốc, Nhật Bản, Hàn Quốc. Giá tận gốc, giao hàng toàn quốc."
            />
            <h1 className="text-3xl font-bold mb-6 text-center">Phụ tùng động cơ xe tải</h1>
            <section className="w-full flex flex-col md:flex-row gap-8">
                <div className="md:flex-1 bg-white rounded-lg shadow-md p-6 h-fit">
                    <h2 className="text-xl font-bold mb-4">Phân loại</h2>
                    {categories.map((category) => (
                        <div key={category} className="flex items-center mb-2">
                            <input
                                type="checkbox"
                                id={`category-${category}`}
                                checked={selectedCategories.includes(category)}
                                onChange={() => handleCategoryChange(category)}
                                className="mr-2"
                            />
                            <label htmlFor={`category-${category}`}>{categoryLabel(category)}</label>
                        </div>
                    ))}
                </div>
                <div className="md:flex-3 flex flex-col">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : error ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="text-red-500 text-lg">{error}</div>
                        </div>
                    ) : products.length === 0 ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="text-gray-500 text-lg">Không có sản phẩm!</div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {products.map((product) => (
                                    <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden relative">
                                        {product.featured && (
                                            <span className="absolute top-2 left-2 z-10 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
                                                Sản phẩm đặc biệt
                                            </span>
                                        )}
                                        <Link to={productPath(product)} state={{ product }}>
                                            <img
                                                src={imageUrl(product.image)}
                                                alt={product.category ? `${product.name} – ${categoryLabel(product.category)}` : product.name}
                                                loading="lazy"
                                                decoding="async"
                                                className="w-full h-48 object-contain bg-gray-100"
                                                onError={(e) => (e.currentTarget.src = fallbackImage)}
                                            />
                                        </Link>
                                        <div className="p-4">
                                            <h2 className="font-bold text-lg mb-2">{product.name}</h2>
                                            <p className="text-gray-600 line-clamp-3">{product.description}</p>
                                            <Link
                                                to={productPath(product)}
                                                state={{ product }}
                                                className="mt-2 inline-block text-blue-500 hover:underline"
                                            >
                                                Xem chi tiết {product.name}
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-center gap-4 mt-6">
                                <button
                                    onClick={() => setOffset(offset - limit)}
                                    className="p-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:bg-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors duration-200"
                                    disabled={offset === 0}
                                >
                                    <HiChevronLeft className="h-6 w-6" />
                                </button>
                                <button
                                    onClick={() => setOffset(offset + limit)}
                                    className="p-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 disabled:bg-gray-400 cursor-pointer disabled:cursor-not-allowed transition-colors duration-200"
                                    disabled={offset + limit >= total}
                                >
                                    <HiChevronRight className="h-6 w-6" />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
};

export default Products;