import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import type { AuthRequest } from '../middleware/auth.middleware';
import logger from '../utils/logger';

const prisma = new PrismaClient();

// Get popup settings for a site
export const getPopupSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;

    // Verify site ownership
    const site = await prisma.site.findFirst({
      where: {
        id: parseInt(siteId),
        userId: parseInt(req.userId!),
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found or unauthorized',
      });
      return;
    }

    // Get popup settings
    let popupSettings = await prisma.popupSettings.findUnique({
      where: {
        siteId: parseInt(siteId),
      },
    });

    // If no settings exist, return defaults
    if (!popupSettings) {
      res.json({
        success: true,
        data: {
          enabled: true,
          showDelay: 3000,
          title: '👋 Merhaba!',
          description: 'Sitenizi daha iyi anlayabilmemiz için bilgilerinizi paylaşmak ister misiniz?',
          primaryButtonText: '✅ Paylaş',
          primaryButtonColor: '#007cba',
          secondaryButtonText: '🚫 Bilgilerimi Gönderme',
          secondaryButtonColor: '#666666',
          maxWidth: '400px',
          borderRadius: '10px',
          backgroundColor: '#ffffff',
          overlayColor: 'rgba(0,0,0,0.7)',
          fields: ['first_name', 'last_name', 'email', 'phone'],
          kvkkEnabled: false,
          kvkkText: 'Kişisel verilerimin işlenmesine ve <a href="/kvkk" target="_blank">KVKK Aydınlatma Metni</a>\'ni okuduğumu onaylıyorum.',
          captchaEnabled: false,
          captchaSiteKey: '',
        },
      });
      return;
    }

    res.json({
      success: true,
      data: popupSettings,
    });
  } catch (error) {
    logger.error('Error fetching popup settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch popup settings',
    });
  }
};

// Update popup settings for a site
export const updatePopupSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { siteId } = req.params;
    const {
      enabled,
      showDelay,
      title,
      description,
      primaryButtonText,
      primaryButtonColor,
      secondaryButtonText,
      secondaryButtonColor,
      maxWidth,
      borderRadius,
      backgroundColor,
      overlayColor,
      fields,
      kvkkEnabled,
      kvkkText,
      captchaEnabled,
      captchaSiteKey,
    } = req.body;

    // Verify site ownership
    const site = await prisma.site.findFirst({
      where: {
        id: parseInt(siteId),
        userId: parseInt(req.userId!),
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Site not found or unauthorized',
      });
      return;
    }

    // Upsert popup settings
    const popupSettings = await prisma.popupSettings.upsert({
      where: {
        siteId: parseInt(siteId),
      },
      update: {
        enabled: enabled ?? true,
        showDelay: showDelay ?? 3000,
        title: title ?? '👋 Merhaba!',
        description: description ?? 'Sitenizi daha iyi anlayabilmemiz için bilgilerinizi paylaşmak ister misiniz?',
        primaryButtonText: primaryButtonText ?? '✅ Paylaş',
        primaryButtonColor: primaryButtonColor ?? '#007cba',
        secondaryButtonText: secondaryButtonText ?? '🚫 Bilgilerimi Gönderme',
        secondaryButtonColor: secondaryButtonColor ?? '#666666',
        maxWidth: maxWidth ?? '400px',
        borderRadius: borderRadius ?? '10px',
        backgroundColor: backgroundColor ?? '#ffffff',
        overlayColor: overlayColor ?? 'rgba(0,0,0,0.7)',
        fields: fields ?? ['first_name', 'last_name', 'email', 'phone'],
        kvkkEnabled: kvkkEnabled ?? false,
        kvkkText: kvkkText ?? 'Kişisel verilerimin işlenmesine ve <a href="/kvkk" target="_blank">KVKK Aydınlatma Metni</a>\'ni okuduğumu onaylıyorum.',
        captchaEnabled: captchaEnabled ?? false,
        captchaSiteKey: captchaSiteKey ?? '',
      },
      create: {
        siteId: parseInt(siteId),
        enabled: enabled ?? true,
        showDelay: showDelay ?? 3000,
        title: title ?? '👋 Merhaba!',
        description: description ?? 'Sitenizi daha iyi anlayabilmemiz için bilgilerinizi paylaşmak ister misiniz?',
        primaryButtonText: primaryButtonText ?? '✅ Paylaş',
        primaryButtonColor: primaryButtonColor ?? '#007cba',
        secondaryButtonText: secondaryButtonText ?? '🚫 Bilgilerimi Gönderme',
        secondaryButtonColor: secondaryButtonColor ?? '#666666',
        maxWidth: maxWidth ?? '400px',
        borderRadius: borderRadius ?? '10px',
        backgroundColor: backgroundColor ?? '#ffffff',
        overlayColor: overlayColor ?? 'rgba(0,0,0,0.7)',
        fields: fields ?? ['first_name', 'last_name', 'email', 'phone'],
        kvkkEnabled: kvkkEnabled ?? false,
        kvkkText: kvkkText ?? 'Kişisel verilerimin işlenmesine ve <a href="/kvkk" target="_blank">KVKK Aydınlatma Metni</a>\'ni okuduğumu onaylıyorum.',
        captchaEnabled: captchaEnabled ?? false,
        captchaSiteKey: captchaSiteKey ?? '',
      },
    });

    logger.info(`Popup settings updated for site ${siteId}`);

    res.json({
      success: true,
      data: popupSettings,
      message: 'Popup settings updated successfully',
    });
  } catch (error) {
    logger.error('Error updating popup settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update popup settings',
    });
  }
};

// Get popup settings by API key (for tracking script)
export const getPopupSettingsByApiKey = async (req: any, res: Response): Promise<void> => {
  try {
    const { apiKey } = req.query;

    if (!apiKey) {
      res.status(400).json({
        success: false,
        error: 'API key is required',
      });
      return;
    }

    // Find site by API key
    const site = await prisma.site.findUnique({
      where: {
        apiKey: apiKey as string,
      },
      include: {
        popupSettings: true,
      },
    });

    if (!site) {
      res.status(404).json({
        success: false,
        error: 'Invalid API key',
      });
      return;
    }

    // If no settings exist, return defaults
    if (!site.popupSettings) {
      res.json({
        success: true,
        data: {
          enabled: true,
          showDelay: 3000,
          title: '👋 Merhaba!',
          description: 'Sitenizi daha iyi anlayabilmemiz için bilgilerinizi paylaşmak ister misiniz?',
          primaryButtonText: '✅ Paylaş',
          primaryButtonColor: '#007cba',
          secondaryButtonText: '🚫 Bilgilerimi Gönderme',
          secondaryButtonColor: '#666666',
          maxWidth: '400px',
          borderRadius: '10px',
          backgroundColor: '#ffffff',
          overlayColor: 'rgba(0,0,0,0.7)',
          fields: ['first_name', 'last_name', 'email', 'phone'],
          kvkkEnabled: false,
          kvkkText: 'Kişisel verilerimin işlenmesine ve <a href="/kvkk" target="_blank">KVKK Aydınlatma Metni</a>\'ni okuduğumu onaylıyorum.',
          captchaEnabled: false,
          captchaSiteKey: '',
        },
      });
      return;
    }

    res.json({
      success: true,
      data: site.popupSettings,
    });
  } catch (error) {
    logger.error('Error fetching popup settings by API key:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch popup settings',
    });
  }
};
