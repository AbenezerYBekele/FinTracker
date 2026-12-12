import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import type { CategoryId } from "../types/models";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export interface Category {
    id: CategoryId;
    name: string;
    icon: IconName;
}

export const CATEGORIES: readonly Category[] = [
    { id: "food", name: "Food & Drinks", icon: "fast-food" },
    { id: "shopping", name: "Shopping", icon: "cart" },
    { id: "transportation", name: "Transportation", icon: "car" },
    { id: "entertainment", name: "Entertainment", icon: "film" },
    { id: "bills", name: "Bills", icon: "receipt" },
    { id: "income", name: "Income", icon: "cash" },
    { id: "other", name: "Other", icon: "ellipsis-horizontal" },
];

export const CATEGORY_IDS: readonly CategoryId[] = CATEGORIES.map((category) => category.id);

export function isCategoryId(value: unknown): value is CategoryId {
    return typeof value === "string" && (CATEGORY_IDS as readonly string[]).includes(value);
}

export function getCategoryIcon(categoryId: string): IconName {
    return CATEGORIES.find((category) => category.id === categoryId)?.icon ?? "pricetag-outline";
}

export function getCategoryName(categoryId: string): string {
    return CATEGORIES.find((category) => category.id === categoryId)?.name ?? categoryId;
}
