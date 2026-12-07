export function calcSubtotal(quantity, unitPrice) {
    return Math.round(Number(quantity) * Number(unitPrice))
}

export function calcTotal(items) {
    return items.reduce((total, item) => total + calcSubtotal(item.quantity, item.unitPrice), 0)
}