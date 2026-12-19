// ★ SAMPLE MODULE — the reference for new features (NEW_MODULE_GUIDE.md).
// To remove it, follow NEW_PROJECT_SETUP.md → "Remove the sample module".
import { unwrapData } from '@/lib/api/base-query';
import type { ApiPaginated, ListQuery, Schema } from '@/lib/api/types';
import { api } from '@/store/api';

/** Generated from the backend's OpenAPI document: never write response types by hand. */
export type Category = Schema<'Category'>;

export interface CategoryInput {
  name: string;
  /** Omit to let the backend derive it from the name. */
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}

const LIST = { type: 'Category', id: 'LIST' } as const;

export const categoriesApi = api.injectEndpoints({
  endpoints: (build) => ({
    listCategories: build.query<ApiPaginated<Category>, ListQuery>({
      query: (params) => ({ url: '/categories', params }),
      providesTags: (result) => [
        LIST,
        ...(result?.data.map((c) => ({ type: 'Category' as const, id: c.id })) ?? []),
      ],
    }),
    createCategory: build.mutation<Category, CategoryInput>({
      query: (data) => ({ url: '/categories', method: 'POST', data }),
      transformResponse: unwrapData<Category>,
      invalidatesTags: [LIST],
    }),
    updateCategory: build.mutation<Category, { id: string } & Partial<CategoryInput>>({
      query: ({ id, ...data }) => ({ url: `/categories/${id}`, method: 'PATCH', data }),
      transformResponse: unwrapData<Category>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Category', id }, LIST],
    }),
    deleteCategory: build.mutation<void, { id: string }>({
      query: ({ id }) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: [LIST],
    }),
  }),
});

export const {
  useListCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
