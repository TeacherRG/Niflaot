/**
 * Маршрут открытой страницы: `#…` из адреса, а у страницы целого рассказа (`/stories/<n>/`) — её маршрут `#/stories/<n>/all`,
 * хотя в адресе его нет. Адрес такой страницы после загрузки не меняется нарочно: Chrome на Android решает, можно ли её
 * прослушать («Прослушать эту страницу»), один раз — через полсекунды после первого показа — и помнит ответ за точным
 * адресом; изменился адрес (`?lang=`, `#…`) — пункта в меню нет (ReadAloudController.java, владелец, 29.12.2026).
 */
const STORY = /^\/(?:(?:de|en|uk)\/)?stories\/(\d{1,3})\/?$/;
export const storyPage = () => !location.hash && STORY.test(location.pathname);
export const pageHash = () => location.hash || (storyPage() ? `#/stories/${location.pathname.match(STORY)![1]}/all` : '');
