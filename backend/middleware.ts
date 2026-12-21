import { Request, Response, NextFunction } from 'express';
import { listCategories, QueryParams } from './model/model';

interface QueryRequest extends Request {
    queryParams?: QueryParams;
}

const badRequest = (res: Response, details: string, title = 'Bad Request') =>
    res.status(400).json({ result: 'error', errors: [{ status: 400, title, details }] });

const asStrings = (value: unknown): string[] =>
    (Array.isArray(value) ? value : value === undefined ? [] : [value]).map((v) => String(v));

// ?offset=0&limit=10&category=Piston&category=Miểng&search=hino&sort[name]=asc
const validateQueryParams = (req: QueryRequest, res: Response, next: NextFunction) => {
    const offset = parseInt(String(req.query.offset ?? ''), 10) || 0;
    const limit = parseInt(String(req.query.limit ?? ''), 10) || 10;
    if (offset < 0 || limit <= 0 || limit > 100) return badRequest(res, 'Invalid pagination parameters');

    const queryParams: QueryParams = { offset, limit };

    if (req.query.sort && typeof req.query.sort === 'object') {
        const sort = req.query.sort as Record<string, string>;
        const field = Object.keys(sort)[0];
        const order = sort[field];
        if (order !== 'asc' && order !== 'desc') return badRequest(res, 'Invalid sort order');
        queryParams.sort = { field, order };
    }

    const categories = asStrings(req.query.category).filter(Boolean);
    if (categories.length) queryParams.categories = categories.slice(0, 20);

    const search = asStrings(req.query.search)[0]?.trim();
    if (search) queryParams.search = search.slice(0, 100);

    req.queryParams = queryParams;
    next();
};

const validateItem = async (req: Request, res: Response, next: NextFunction) => {
    const { name, description, category } = req.body ?? {};

    if (typeof name !== 'string' || typeof description !== 'string' || !name.trim() || !description.trim()) {
        return badRequest(res, 'Missing required fields', 'Validation Error');
    }
    if (name.length > 200 || description.length > 10000) {
        return badRequest(res, 'Tên tối đa 200 ký tự, mô tả tối đa 10000 ký tự.', 'Validation Error');
    }

    if (category !== undefined && category !== '') {
        const validCategories = await listCategories();
        if (typeof category !== 'string' || !validCategories.includes(category)) {
            return badRequest(res, `Category must be one of: ${validCategories.join(', ')}`, 'Validation Error');
        }
    }

    next();
};

export { validateQueryParams, validateItem };
