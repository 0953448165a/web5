// Завантаження даних сторінки деталей: порода й поради — паралельно,
// схожі породи — після отримання породи (потрібна її розмірна група).
export async function loadDetails(service, id, signal) {
    const [itemResult, tipsResult] = await Promise.allSettled([
        service.getBreed(id, signal),
        service.getTips(id, signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    const sameSize = await service.getBreedsBySizeGroup(item.sizeGroup, signal);
    return {
        item,
        tips: tipsResult.status === 'fulfilled' ? tipsResult.value : null,
        related: sameSize.filter((other) => other.id !== item.id),
    };
}
//# sourceMappingURL=details-loader.js.map