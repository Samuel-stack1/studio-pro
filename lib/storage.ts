
import { get, set } from 'idb-keyval';

export const saveGalleryToStorage = async (gallery: string[]) => {
    await set('studio-pro-gallery', gallery);
};

export const saveVideoGalleryToStorage = async (gallery: string[]) => {
    await set('studio-pro-video-gallery', gallery);
};

export const loadGalleryFromStorage = async (): Promise<string[]> => {
    return (await get('studio-pro-gallery')) || [];
};

export const loadVideoGalleryFromStorage = async (): Promise<string[]> => {
    return (await get('studio-pro-video-gallery')) || [];
};
