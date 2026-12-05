import { Router } from 'express';
import { authenticate, requirePermission } from '@/middlewares/auth.middleware';
import { handleUploadSingle } from '@/middlewares/upload.middleware';
import { bannersController } from './banners.controller';

const bannersRouter = Router();

// Administrative routes - require banner:manage permission
bannersRouter.use(authenticate, requirePermission('banner:manage'));

// List banners
bannersRouter.get('/', bannersController.listBanners);

// Upload banner image (fixed path before /:id)
bannersRouter.post('/upload-image', handleUploadSingle('image'), bannersController.uploadImage);

// Reorder banners (fixed path before /:id)
bannersRouter.put('/reorder', bannersController.reorderBanners);

// Create banner
bannersRouter.post('/', bannersController.createBanner);

// Single banner operations
bannersRouter.get('/:id', bannersController.getBannerById);
bannersRouter.put('/:id', bannersController.updateBanner);
bannersRouter.patch('/:id/toggle', bannersController.toggleActive);
bannersRouter.delete('/:id', bannersController.deleteBanner);

// Public router
const publicBannersRouter = Router();
publicBannersRouter.get('/', bannersController.getPublicBanners);

export { bannersRouter, publicBannersRouter };
