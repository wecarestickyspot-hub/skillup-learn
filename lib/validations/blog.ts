import * as z from "zod";

/**
 * =========================================================
 * BLOG CREATE / EDIT SCHEMA
 * =========================================================
 *
 * Client se sirf editable content accept hoga.
 * Sensitive/system fields intentionally yahan nahi hain:
 *
 * - isPublished
 * - isAiDraft
 * - authorName
 * - views
 * - id
 * - createdAt
 * - updatedAt
 */

export const blogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, {
      message: "Title must be at least 3 characters long.",
    })
    .max(120, {
      message: "Title cannot exceed 120 characters.",
    }),

  slug: z
    .string()
    .trim()
    .min(3, {
      message: "Slug is required.",
    })
    .max(200, {
      message: "Slug is too long.",
    })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message:
        "Slug can only contain lowercase letters, numbers, and hyphens.",
    }),

  excerpt: z
    .string()
    .trim()
    .min(10, {
      message: "Excerpt must be at least 10 characters.",
    })
    .max(160, {
      message: "Excerpt should be under 160 characters for SEO.",
    }),

  content: z
    .string()
    .trim()
    .min(20, {
      message: "Content is required and cannot be empty.",
    }),

  category: z
    .string()
    .trim()
    .min(2, {
      message: "Category is required.",
    })
    .max(100, {
      message: "Category is too long.",
    }),

  coverImage: z
    .string()
    .url({
      message: "Must be a valid image URL.",
    })
    .optional()
    .or(z.literal("")),

  metaTitle: z
    .string()
    .trim()
    .max(60, {
      message: "Meta title should be under 60 characters for SEO.",
    })
    .optional()
    .or(z.literal("")),

  metaDescription: z
    .string()
    .trim()
    .max(160, {
      message: "Meta description should be under 160 characters for SEO.",
    })
    .optional()
    .or(z.literal("")),
});


/**
 * =========================================================
 * BLOG PUBLISH SCHEMA
 * =========================================================
 *
 * Publishing is a separate server-side action.
 * Client directly isPublished=true nahi bhejega.
 */

export const blogPublishSchema = z.object({
  isPublished: z.boolean(),
});


/**
 * =========================================================
 * TYPES
 * =========================================================
 */

export type BlogFormValues = z.infer<typeof blogSchema>;
export type BlogPublishValues = z.infer<typeof blogPublishSchema>;