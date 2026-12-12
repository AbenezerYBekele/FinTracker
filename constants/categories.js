export const CATEGORIES = [
    { id: "food", name: "Food & Drinks", icon: "fast-food" },
    { id: "shopping", name: "Shopping", icon: "cart" },
    { id: "transportation", name: "Transportation", icon: "car" },
    { id: "entertainment", name: "Entertainment", icon: "film" },
    { id: "bills", name: "Bills", icon: "receipt" },
    { id: "income", name: "Income", icon: "cash" },
    { id: "other", name: "Other", icon: "ellipsis-horizontal" },
];

export const CATEGORY_IDS = CATEGORIES.map((category) => category.id);

const ICON_BY_ID = Object.fromEntries(CATEGORIES.map((category) => [category.id, category.icon]));

export function getCategoryIcon(categoryId) {
    return ICON_BY_ID[categoryId] ?? "pricetag-outline";
}

export function getCategoryName(categoryId) {
    return CATEGORIES.find((category) => category.id === categoryId)?.name ?? categoryId;
}
