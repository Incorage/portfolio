export const publicAsset = (path: string) => `${process.env.NEXT_PUBLIC_PORTFOLIO_BASE_PATH ?? ""}${path}`;

export const assets = {
  favicon: publicAsset("/favicon.svg"),
  avatar: publicAsset("/avatar.webp"),
  telegramWhite: publicAsset("/icons/button-tg-icon.svg"),
  telegramIcon: publicAsset("/icons/icon-button-social-telegram.svg"),
  vkIcon: publicAsset("/icons/icon-button-social-vk.svg"),
  copyIcon: publicAsset("/icons/email-copy-button.svg"),
  geolocationIcon: publicAsset("/icons/geolocation-icon.svg"),
  menuIcon: publicAsset("/icons/menu-button-icon.svg"),
  downloadIcon: publicAsset("/icons/resume-button-icon-download.svg"),
  languageRu: publicAsset("/icons/language_ru.svg"),
  languageEn: publicAsset("/icons/language_en.svg"),
  dragIcon: publicAsset("/drag-icon.svg"),
  logoKurt: publicAsset("/cases/Cases/Company_Logo/Logo_Case_1.svg"),
  logoFlow: publicAsset("/cases/Cases/Company_Logo/Logo_Case_2.svg"),
  logoCentr: publicAsset("/cases/Cases/Company_Logo/Logo_Case_3.svg"),
  franchise: {
    dashboard: publicAsset("/cases/franchise/dashboard.webp"),
    phone: publicAsset("/cases/franchise/phone.webp"),
    schedule: publicAsset("/cases/franchise/schedule.webp"),
    objects: publicAsset("/cases/franchise/objects.webp"),
    chat: publicAsset("/cases/franchise/chat.webp"),
    form: publicAsset("/cases/franchise/form.webp"),
    result: publicAsset("/cases/franchise/result.webp"),
  },
  project1: [
    publicAsset("/cases/Cases/Case_1/1.webp"),
    publicAsset("/cases/Cases/Case_1/2.webp"),
    publicAsset("/cases/Cases/Case_1/3.webp"),
    publicAsset("/cases/Cases/Case_1/4.webp")
  ],
  project1Previews: [
    publicAsset("/cases/previews/Case_1/1.webp"),
    publicAsset("/cases/previews/Case_1/2.webp"),
    publicAsset("/cases/previews/Case_1/3.webp"),
    publicAsset("/cases/previews/Case_1/4.webp")
  ],
  project2: [
    publicAsset("/cases/Cases/Case_2/1.webp"),
    publicAsset("/cases/Cases/Case_2/2.webp"),
    publicAsset("/cases/Cases/Case_2/3.webp"),
    publicAsset("/cases/Cases/Case_2/4.webp")
  ],
  project2Previews: [
    publicAsset("/cases/previews/Case_2/1.webp"),
    publicAsset("/cases/previews/Case_2/2.webp"),
    publicAsset("/cases/previews/Case_2/3.webp"),
    publicAsset("/cases/previews/Case_2/4.webp")
  ],
  project3: [
    publicAsset("/cases/Cases/Case_3/1.webp"),
    publicAsset("/cases/Cases/Case_3/2.webp"),
    publicAsset("/cases/Cases/Case_3/3.webp")
  ],
  project3Previews: [
    publicAsset("/cases/previews/Case_3/1.webp"),
    publicAsset("/cases/previews/Case_3/2.webp"),
    publicAsset("/cases/previews/Case_3/3.webp")
  ]
} as const;
