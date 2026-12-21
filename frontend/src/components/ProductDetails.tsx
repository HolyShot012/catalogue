import React, { useEffect, useState } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { apiUrl, imageUrl, Item } from '../config';
import fallbackImage from '../assets/temp.png';

const ProductDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { state } = useLocation();
    // Show the product passed from the list right away, if there is one...
    const passed = state?.product as Item | undefined;
    const [product, setProduct] = useState<Item | null>(passed && String(passed.id) === id ? passed : null);
    const [loading, setLoading] = useState(!product);
    const [notFound, setNotFound] = useState(false);

    // ...and always load it from the API, so direct links and refreshes work too.
    useEffect(() => {
        let cancelled = false;
        setNotFound(false);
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
                <h1 className="text-3xl font-bold">Chi tiết sản phẩm</h1>
                <div className="text-gray-600 text-lg">Không tìm thấy sản phẩm</div>
                <Link to="/san-pham" className="text-blue-500 hover:underline">← Quay lại danh sách sản phẩm</Link>
            </main>
        );
    }

    return (
        <main className="min-h-screen p-4 sm:p-10 bg-gray-100 flex flex-col items-center">
            <div className="w-full max-w-5xl mb-4">
                <Link to="/san-pham" className="text-blue-500 hover:underline">← Sản phẩm</Link>
            </div>
            <h1 className="text-3xl font-bold mb-6">Chi tiết sản phẩm</h1>
            <section className="flex flex-col sm:flex-row gap-6 sm:gap-10 w-full max-w-5xl">
                <div className="w-full sm:w-1/2">
                    <div className="relative aspect-square max-w-md mx-auto">
                        <img
                            src={imageUrl(product.image)}
                            alt={product.name}
                            className="w-full h-full object-cover rounded-lg shadow-lg bg-gray-200"
                            onError={(e) => (e.currentTarget.src = fallbackImage)}
                        />
                    </div>
                </div>
                <div className="w-full sm:w-1/2 space-y-6">
                    <h2 className="text-2xl sm:text-3xl font-bold">{product.name}</h2>
                    {product.category && (
                        <p className="text-gray-700">
                            <span className="font-semibold">Phân loại:</span> {product.category}
                        </p>
                    )}
                    <div>
                        <h3 className="text-xl font-semibold mb-2">Mô tả</h3>
                        <p className="text-gray-600 whitespace-pre-line">{product.description}</p>
                    </div>
                    <Link
                        to="/lien-he"
                        className="inline-block bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Liên hệ
                    </Link>
                </div>
            </section>
        </main>
    );
};

export default ProductDetails;
