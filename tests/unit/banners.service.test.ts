import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BannersService } from '@/modules/banners/banners.service';
import type { IBannersRepository } from '@/modules/banners/banners.repository';
import type { IAuditService } from '@/services/audit.service';
import { storageService } from '@/services/storage.service';

describe('BannersService.uploadBannerImage (BUG-S11-2)', () => {
  let service: BannersService;

  beforeEach(() => {
    vi.restoreAllMocks();
    const mockRepo = {} as IBannersRepository;
    const mockAudit = { record: vi.fn().mockResolvedValue(undefined) } as unknown as IAuditService;
    service = new BannersService(mockRepo, mockAudit);
  });

  it('rejects non-image payloads failing magic-byte validation', async () => {
    const fakeFile = {
      buffer: Buffer.from('<svg><script>alert(1)</script></svg>'),
      originalname: 'evil.svg',
      mimetype: 'image/svg+xml',
      size: 36,
    } as Express.Multer.File;

    await expect(service.uploadBannerImage(fakeFile)).rejects.toThrow(
      'Invalid image file. Only PNG, JPEG, and WebP are allowed for banners.',
    );
  });

  it('uploads valid PNG image to banners folder and returns imageUrl', async () => {
    const pngMagic = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const validFile = {
      buffer: pngMagic,
      originalname: 'hero.png',
      mimetype: 'image/png',
      size: pngMagic.length,
    } as Express.Multer.File;

    const uploadMock = vi.fn().mockResolvedValue({
      url: 'https://res.cloudinary.com/diano/image/upload/banners/hero.png',
      publicId: 'banners/hero',
    });
    vi.spyOn(storageService, 'getAdapter').mockReturnValue({
      upload: uploadMock,
      delete: vi.fn(),
    });

    const result = await service.uploadBannerImage(validFile);
    expect(result).toEqual({
      imageUrl: 'https://res.cloudinary.com/diano/image/upload/banners/hero.png',
    });
    expect(uploadMock).toHaveBeenCalledWith(
      expect.objectContaining({ mimetype: 'image/png', originalname: 'hero.png' }),
      'banners',
    );
  });
});
