import fs from 'fs';
import path from 'path';

// Starting data loaded into Supabase by seed/seed.ts. After that the database
// is the source of truth: edit products in the admin dashboard, not here.

export const PHOTO_DIR = path.join(__dirname, 'photos');

// Product groups, in the order the website shows them.
export const CATEGORIES = [
    'Xi lanh',
    'Bộ hơi',
    'Piston',
    'Séc măng',
    'Miểng',
    'Trục cam - Trục cơ',
    'Ron bộ',
    'Sinh hàn',
    'Valve - Git',
    'Bơm',
];

export interface SeedProduct {
    name: string;
    category: string;
    description: string;
    featured?: boolean;
    // Photos are seed/photos/<photoPrefix>-<n>.webp
    photoPrefix?: string;
    // Which photo (number in the file name) to show first. Default: 1.
    firstPhoto?: number;
}

// Photos for one product: seed/photos/<prefix>-1.webp, -2.webp, ... in number
// order, starting at firstPhoto. Returned as Storage paths (products/<file>).
export const productPhotos = (prefix?: string, first = 1): string[] => {
    if (!prefix) return [];
    const dir = PHOTO_DIR;
    if (!fs.existsSync(dir)) return [];
    const re = new RegExp(`^${prefix}-(\\d+)\\.webp$`);
    const photos = fs
        .readdirSync(dir)
        .map((f) => ({ f, m: re.exec(f) }))
        .filter((x) => x.m)
        .sort((a, b) => Number(a.m![1]) - Number(b.m![1]))
        .map((x) => `products/${x.f}`);
    const start = photos.indexOf(`products/${prefix}-${first}.webp`);
    return start > 0 ? [...photos.slice(start), ...photos.slice(0, start)] : photos;
};

const STANDARD_BENEFITS = `Ưu điểm:
- Có sẵn để giao hàng ngay
- Giá thành cạnh tranh, chất lượng tốt
- Đa dạng các dòng xe, hàng chuẩn đẹp
- Hỗ trợ khách hàng nếu có vấn đề khi vừa nhận hàng`;

const ALL_TRUCKS = 'Kích thước: cho mọi dòng xe tải nặng, nhẹ (liên hệ để được tư vấn thêm).';

// Source: "Thông tin các sản phẩm" and "Giới thiệu công ty" in the company's Drive folder.
export const SEED_PRODUCTS: SeedProduct[] = [
    {
        name: 'Xi lanh kết hợp inox SUS304 – Dongfeng 375, NT855, KTA19',
        category: 'Xi lanh',
        featured: true,
        photoPrefix: 'xi-lanh',
        firstPhoto: 11,
        description: `Sản phẩm đặc biệt – Đại Lộc Phát phân phối độc quyền tại Việt Nam.
Chất liệu: đúc kết hợp inox SUS304 và gang xám hợp kim. Xi lanh thông thường trên thị trường không có lớp inox bảo vệ phần lưng nên sơ mi nhanh bị thủng.
Kích thước: xi lanh Dongfeng 375, NT855, KTA19 (liên hệ để được tư vấn thêm).
Ưu điểm:
- Chống thủng lưng, độ bền vượt trội so với xi lanh thông thường
- Bảo hành chống thủng lưng 2 năm, theo dõi bằng mã QR in trên sản phẩm
- Tăng tuổi thọ, tiết kiệm chi phí và thời gian cho chủ xe chạy đường dài`,
    },
    {
        name: 'Bộ hơi SLK',
        category: 'Bộ hơi',
        featured: true,
        photoPrefix: 'so-mi-slk',
        description: `Sản phẩm đặc biệt – sản phẩm độc quyền của Đại Lộc Phát.
${ALL_TRUCKS}
Ưu điểm:
- Sản xuất theo công nghệ tiên tiến, không cần chạy rô-đa khi mới lắp vào động cơ
- Bảo hành chính hãng 6 tháng bằng mã QR code`,
    },
    {
        name: 'Xi lanh (sơ mi) xe tải',
        category: 'Xi lanh',
        photoPrefix: 'xi-lanh',
        firstPhoto: 7,
        description: `Chất liệu: xi lanh kiếng hoặc xi lanh gang (nhận làm theo kích thước yêu cầu).
- Xi lanh thép dùng bạc gang
- Xi lanh kiếng dùng được cả bạc thép và bạc gang
${ALL_TRUCKS}
Ưu điểm:
- Giá thành cạnh tranh
- Nhận làm theo kích thước hoặc mẫu của khách
- Đa dạng các dòng xe, hàng chuẩn đẹp
- Hỗ trợ khách hàng nếu có vấn đề khi nhận hàng`,
    },
    {
        name: 'Piston xe tải',
        category: 'Piston',
        photoPrefix: 'piston',
        description: `Chất liệu: nhôm hoặc gang tùy từng dòng.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Séc măng (bạc séc măng) xe tải',
        category: 'Séc măng',
        photoPrefix: 'sec-mang',
        description: `Chất liệu: có hai loại thép và gang.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Miểng dên và ba lê',
        category: 'Miểng',
        photoPrefix: 'mieng',
        description: `Chất liệu: có hai loại nhôm và đồng.
Cấu tạo: gồm miểng dên và ba lê.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Trục cam và trục cơ',
        category: 'Trục cam - Trục cơ',
        photoPrefix: 'truc-cam-truc-co',
        description: `Chất liệu: thép đúc.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Ron bộ',
        category: 'Ron bộ',
        photoPrefix: 'ron-bo',
        description: `Chất liệu: có hai loại ron giấy và ron thép.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Valve và git',
        category: 'Valve - Git',
        photoPrefix: 'valve-git',
        description: `${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Nắp sinh hàn',
        category: 'Sinh hàn',
        description: `Chất liệu: nhôm.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Ruột sinh hàn',
        category: 'Sinh hàn',
        description: `Chất liệu: thép.
${ALL_TRUCKS}
${STANDARD_BENEFITS}`,
    },
    {
        name: 'Bơm nhớt',
        category: 'Bơm',
        description: `Bơm nhớt cho các dòng xe tải nặng, nhẹ.
Liên hệ để được tư vấn và báo giá.`,
    },
    {
        name: 'Bơm nước',
        category: 'Bơm',
        description: `Bơm nước cho các dòng xe tải nặng, nhẹ.
Liên hệ để được tư vấn và báo giá.`,
    },
];
