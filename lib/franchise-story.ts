import { assets } from "@/lib/assets";
import type { Language } from "@/lib/portfolio";

type CaseImage = keyof typeof assets.franchise;
type Chapter = {
  title: string;
  body: string[];
  images?: CaseImage[];
  caption?: string;
};

export const franchiseStory: Record<Language, Chapter[]> = {
  ru: [
    {
      title: "Задача и моя роль",
      body: [
        "У директора магазина день строится вокруг смен. Нужно проверить, кто назначен, найти замену, ответить сотруднику и разобраться с заявками. Владелец сети смотрит на ту же работу в масштабе нескольких объектов. Для обоих важно, к какому магазину и дню относится каждое действие.",
        "Я отвечал за UX/UI кабинета «АУТ»: проектировал сценарии, экраны для компьютера и телефона, общие компоненты и состояния форм. Работал с двумя фронтенд-разработчиками, тремя бэкенд-разработчиками и QA. Ниже — решения, которые можно пройти в прототипе."
      ]
    },
    {
      title: "С чего начинается рабочий день",
      body: [
        "На главной директор сначала видит выбранный объект. Отсюда можно создать заявку на персонал или завести обращение. Это разные задачи: у заявки есть дата, должность и часы, у обращения — вопрос, по которому нужен ответ.",
        "Заявки и обращения получили отдельные сводки. Рядом с количеством видны записи, к которым можно сразу перейти. В активности событие привязано к объекту и времени, а в миниатюре чата есть имя собеседника и последнее сообщение. Так директор решает, какой вопрос открыть первым."
      ]
    },
    {
      title: "Один табель в двух масштабах",
      body: [
        "За компьютером директор сравнивает загрузку по дням. Я разложил месяц по горизонтали: дата остаётся над столбцом, а слева закреплён объект. В длинном списке можно прокручивать смены и по-прежнему видеть, какому магазину и дню они принадлежат.",
        "На телефоне точка входа — выбранный день. Полоса дат переключает список смен, итог под ним показывает количество заявок и часы именно за этот день. При прокрутке панель фильтров сворачивается, календарь и выбор объекта остаются доступны.",
        "Статус отвечает на вопрос, что происходит со сменой. Дополнительные признаки уточняют обстоятельства: например, заявка создана менее чем за сутки или после начала смены. Подробности вынесены в карточку, где видны должность, время и назначения."
      ],
      images: ["schedule"], caption: "Табель распределительного центра. Колонка объекта и даты сохраняют контекст при прокрутке."
    },
    {
      title: "Четыре заявки из одной формы",
      body: [
        "Для нескольких смен повторяются одни и те же поля. Поэтому объект и рабочие часы задаются один раз, а даты и должности выбираются множественно. Например, продавец и диспетчер на 23 и 24 декабря — четыре отдельные заявки.",
        "Операция может завершиться по-разному для каждой пары. В показанном примере на одну дату должность недоступна на объекте, другая дата закрыта для создания. Одного общего сообщения об ошибке здесь мало: человеку нужно понять, какую запись изменить.",
        "В результате сначала видно соотношение несозданных заявок к общему количеству. Ниже каждая строка называет объект, дату, должность и причину. Если строк много, прокручивается список, а кнопка закрытия остаётся на месте."
      ],
      images: ["form", "result"], caption: "Две даты и две должности в заполненной форме. В результате видна причина отказа по каждой из четырёх заявок."
    },
    {
      title: "Магазины собираются в секторы",
      body: [
        "Когда объектов несколько, нужен и поиск конкретной точки, и работа с группой. В каталоге я сохранил обычный список с адресами и добавил секторы. Сектор открывается как папка: внутри видны его объекты, оттуда можно перейти к нужному магазину.",
        "Чтобы распределить точки, пользователь отмечает их в списке. Действия с группой появляются после выбора. Так перенос нескольких магазинов выполняется за одну операцию, а при обычном просмотре список остаётся компактным.",
        "У настроек объекта разная цена ошибки. Автоподтверждение вынесено на отдельную вкладку. Перед изменением диалог повторяет название объекта и предупреждает, что настройка сохранится сразу. Отмена возвращает к прежнему состоянию переключателя."
      ],
      images: ["objects"], caption: "Каталог объединяет поиск отдельного магазина и переход к объектам сектора."
    },
    {
      title: "От сообщения к рабочему вопросу",
      body: [
        "С главной можно открыть конкретный диалог прямо по последнему сообщению. На большом экране список собеседников остаётся рядом с перепиской. Внутри разговора прокручивается история, имя собеседника и поле ввода остаются видимыми.",
        "Вложения разделены на фотографии и документы. Это особенно заметно на примере графика смен: сотрудник получает именованный PDF прямо в разговоре и может вернуться к нему по истории. Уведомления о других событиях открываются отдельно, рядом с кнопкой в шапке."
      ],
      images: ["chat"], caption: "В прототипе сотрудник запрашивает актуальный график, а директор отвечает документом в том же чате."
    },
    {
      title: "Общие правила для разных экранов",
      body: [
        "Выбор объекта, поиск с множественным выбором и календарь встречаются в нескольких разделах. Я собрал для них общие состояния: пустое поле, активный поиск, выбранные значения, ошибка и повторное редактирование. Например, выбранную дату можно убрать прямо из формы, не открывая календарь ещё раз.",
        "На телефоне длинная форма открывается нижней панелью. Заголовок и действия закреплены, между ними прокручивается содержимое. Одно правило работает и в фильтрах, и в редактировании записи. Для светлой и тёмной тем у текста, поверхностей, действий и статусов заданы отдельные цветовые роли."
      ]
    },
    {
      title: "Что получилось",
      body: [
        "Получился адаптивный прототип, в котором можно пройти рабочую последовательность целиком: выбрать объект, проверить смену, создать несколько заявок и разобрать ответ по каждой. Табель поддерживает два разных режима работы — обзор месяца за компьютером и проверку дня на телефоне.",
        "Для передачи в разработку в прототипе зафиксированы и пограничные случаи: у смены может отсутствовать время, пакет заявок может завершиться ошибками, а изменение ответственной настройки требует подтверждения. Именно эти состояния определяют, что увидит директор после действия."
      ]
    }
  ],
  en: [
    { title: "The brief and my role", body: ["A store manager works shift by shift: check assignments, find cover, answer an employee and review staffing requests. A network owner needs to follow the same work across locations. Both need to know which store and date an action affects.", "I designed the AUT workflows, desktop and mobile layouts, shared components and form states. I worked with two frontend engineers, three backend engineers and QA. The prototype brings those decisions together in a working sequence."] },
    { title: "The start of a shift", body: ["The dashboard opens with the selected location. Managers can request staff or raise a support ticket. A staffing request needs dates, roles and hours. A ticket starts with a question that needs a reply.", "Separate summaries show requests and tickets alongside records that can be opened immediately. Activity includes a time and location. Chat previews show the sender and latest message so a manager can decide what to open first."] },
    { title: "One timesheet, two scales", body: ["On desktop, managers compare days across a month. Dates stay above the columns and the location stays pinned on the left as the list scrolls. A shift retains its context even when there are many entries.", "On a phone, the selected day becomes the unit of work. The date strip switches shifts and the footer counts requests and hours for that day. Filters collapse on scroll while the calendar and location remain available.", "A status describes progress. Separate markers identify exceptions, such as a late staffing request. Opening a shift reveals its role, hours and individual assignments."], images: ["schedule"], caption: "The location column and dates stay in view while the manager explores a distribution centre’s timesheet." },
    { title: "Four requests from one form", body: ["Managers enter the location and working hours once, then select several dates and roles. A sales assistant and a dispatcher on 23 and 24 December produce four separate requests.", "Each combination has its own outcome. In this example a role is unavailable at the location on one day and the other day is closed. A single error message would leave the manager guessing which entry to change.", "The result starts with the failed count against the total. Each row gives the location, date, role and reason. Long lists scroll independently of the closing action."], images: ["form","result"], caption: "One prototype run, from a completed form to four individually explained outcomes." },
    { title: "Organising stores into sectors", body: ["Managers can search for one location or work with a group. The directory keeps store names and addresses together, with sectors acting as folders that open onto their locations.", "Group actions appear when locations are selected, so several stores can move in one operation. Everyday browsing stays focused on finding a store.", "Automatic confirmation has a dedicated settings tab. A confirmation dialog names the location and explains that the change takes effect immediately. Cancelling leaves the previous setting in place."], images: ["objects"], caption: "The directory supports both individual stores and groups of locations." },
    { title: "Keeping the conversation in context", body: ["A preview on the dashboard opens the relevant conversation. On desktop the conversation list stays alongside the thread. History scrolls independently of the recipient’s name and the composer.", "Photos and documents have distinct attachment actions. In the example, an employee asks for an updated shift schedule and receives a named PDF in the same conversation. Other notifications open beside their header control."], images: ["chat"], caption: "A request for the updated schedule and the manager’s PDF reply in one thread." },
    { title: "Shared interaction rules", body: ["Location selection, searchable multi-selects and date pickers recur throughout the cabinet. I specified empty, selected, focused and error states. An individual date can be removed from a selection directly in the form.", "On mobile, long forms open in a bottom sheet. The body scrolls between a fixed title and actions. The same rule applies to filters and editing, with semantic colours for text, surfaces, actions and statuses across both themes."] },
    { title: "Outcome", body: ["The responsive prototype connects location selection, shift review, batch creation and individual request outcomes. It supports a monthly overview at a desk and a daily check on a phone.", "For implementation, the prototype also covers missing shift times, failed batches and settings that require explicit confirmation. These states specify what happens after a manager acts."] }
  ]
};
