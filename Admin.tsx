import { useRef, useState, type FormEvent } from "react";
import { Icon, type IconName } from "../components/Icon";
import { btnOutline, btnPine, Container, PageIntro } from "../components/ui";
import type { LessonCategory, LessonStatus } from "../data";
import { useStore } from "../store";

const categoryGlyph: Record<LessonCategory, string> = { Таджвид: "ض", Хифз: "ح", Чтение: "ق" };

function StatCard({
  icon,
  tone,
  label,
  value,
  note,
}: {
  icon: IconName;
  tone: string;
  label: string;
  value: string | number;
  note: string;
}) {
  return (
    <div className="flex items-center gap-[18px] border border-line bg-paper p-[22px]">
      <span className={`grid size-11 place-items-center rounded-[4px] ${tone}`}>
        <Icon name={icon} />
      </span>
      <div className="grid">
        <small className="text-[10px] tracking-[1.2px] text-[#8f9893]">{label}</small>
        <strong className="font-display text-[31px] leading-[1.2] font-normal text-pine">{value}</strong>
        <p className="text-[11px] text-[#9ba09d]">{note}</p>
      </div>
    </div>
  );
}

const field =
  "w-full border border-line bg-[#fbfaf6] px-3 py-[11px] text-[13px] text-ink outline-none transition-colors focus:border-gold";

export default function Admin() {
  const { lessons, quizzes, stats, addLesson, deleteLesson, toggleLessonStatus, deleteQuiz, resetData } = useStore();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<LessonCategory>("Таджвид");
  const [status, setStatus] = useState<LessonStatus>("Опубликован");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);

  const focusForm = () => {
    titleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    titleRef.current?.focus({ preventScroll: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 3) {
      setNotice("");
      setError("Введите название урока (минимум 3 символа).");
      return;
    }
    addLesson({
      title: trimmed,
      category,
      status,
      description: description.trim() || "Описание появится позже.",
      symbol: symbol.trim().slice(0, 3),
    });
    setTitle("");
    setSymbol("");
    setDescription("");
    setError("");
    setNotice(
      category === "Таджвид" && status === "Опубликован"
        ? `Урок «${trimmed}» добавлен и уже виден в разделе «Таджвид и Практика».`
        : `Урок «${trimmed}» добавлен.`,
    );
  };

  const handleReset = () => {
    if (window.confirm("Вернуть стартовые уроки, вопросы и статистику? Ваши изменения будут удалены.")) {
      resetData();
      setNotice("Данные сброшены к начальным.");
    }
  };

  return (
    <main>
      <PageIntro
        eyebrow="ПРИВАТНЫЙ РАЗДЕЛ"
        title="Панель управления"
        subtitle="Управляйте учебными материалами и отслеживайте активность."
      >
        <div className="flex flex-wrap gap-3 md:self-center">
          <button type="button" onClick={handleReset} className={btnOutline}>
            <Icon name="refresh" size={17} /> Сбросить данные
          </button>
          <button type="button" onClick={focusForm} className={btnPine}>
            <Icon name="plus" size={17} /> Добавить урок
          </button>
        </div>
      </PageIntro>

      <Container>
        <section className="mb-[26px] grid gap-[18px] md:grid-cols-3">
          <StatCard
            icon="book"
            tone="bg-[#dbeae4] text-pine"
            label="ВСЕГО УРОКОВ"
            value={stats.totalLessons}
            note={`+${stats.addedThisMonth} за этот месяц · черновиков: ${stats.draftLessons}`}
          />
          <StatCard
            icon="check"
            tone="bg-gold-soft text-gold"
            label="АКТИВНЫЕ ТЕСТЫ"
            value={stats.quizCount}
            note={stats.accuracy === null ? "Ответов пока нет" : `${stats.accuracy}% верных ответов`}
          />
          <StatCard
            icon="grid"
            tone="bg-[#e3eee8] text-pine"
            label="УЧЕНИКИ"
            value={stats.students.toLocaleString("ru-RU")}
            note={`в ${stats.publishedLessons} опубликованных уроках`}
          />
        </section>

        <section className="mb-20 grid items-start gap-5 lg:grid-cols-[1fr_350px]">
          <div className="grid gap-5">
            {/* Уроки */}
            <div className="border border-line bg-paper">
              <div className="border-b border-line px-6 py-[22px]">
                <h2 className="font-display text-[22px] font-normal text-pine">Существующие уроки</h2>
                <p className="mt-[3px] text-[11px] text-[#98a09c]">Все опубликованные и черновые материалы</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-[#faf8f3] text-left text-[10px] tracking-[1px] text-[#969e9a] uppercase">
                      <th className="px-[18px] py-[13px] font-bold">Название</th>
                      <th className="px-[18px] py-[13px] font-bold">Категория</th>
                      <th className="px-[18px] py-[13px] font-bold">Статус</th>
                      <th className="px-[18px] py-[13px] font-bold">Учеников</th>
                      <th className="px-[18px] py-[13px]" />
                    </tr>
                  </thead>
                  <tbody>
                    {lessons.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-[18px] py-8 text-center text-muted">
                          Уроков пока нет — добавьте первый через форму.
                        </td>
                      </tr>
                    )}
                    {lessons.map((lesson) => (
                      <tr key={lesson.id} className="border-t border-[#ece9e2]">
                        <td className="px-[18px] py-[13px]">
                          <div className="flex min-w-[230px] items-center gap-2.5">
                            <span className="grid size-[30px] place-items-center bg-[#e3eee8] font-display text-[17px] text-pine">
                              {categoryGlyph[lesson.category]}
                            </span>
                            <strong>{lesson.title}</strong>
                          </div>
                        </td>
                        <td className="px-[18px] py-[13px]">{lesson.category}</td>
                        <td className="px-[18px] py-[13px]">
                          <button
                            type="button"
                            onClick={() => toggleLessonStatus(lesson.id)}
                            title="Нажмите, чтобы сменить статус"
                            className={`rounded-full px-2.5 py-[5px] text-[10px] font-bold whitespace-nowrap transition ${
                              lesson.status === "Черновик"
                                ? "bg-[#eeeae3] text-[#898f8c] hover:bg-[#e5e0d6]"
                                : "bg-[#e5f0e9] text-pine hover:bg-[#d6e8de]"
                            }`}
                          >
                            {lesson.status}
                          </button>
                        </td>
                        <td className="px-[18px] py-[13px]">{lesson.students || "—"}</td>
                        <td className="px-[18px] py-[13px]">
                          <button
                            type="button"
                            onClick={() => deleteLesson(lesson.id)}
                            aria-label={`Удалить урок «${lesson.title}»`}
                            className="flex items-center gap-[5px] text-xs text-[#a04939] transition hover:text-[#7d2f21]"
                          >
                            <Icon name="trash" size={17} /> <span className="hidden sm:inline">Удалить</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Вопросы тренажёра */}
            <div className="border border-line bg-paper">
              <div className="border-b border-line px-6 py-[22px]">
                <h2 className="font-display text-[22px] font-normal text-pine">Вопросы тренажёра памяти</h2>
                <p className="mt-[3px] text-[11px] text-[#98a09c]">Показываются на странице «Таджвид и Практика»</p>
              </div>
              <ul>
                {quizzes.length === 0 && <li className="px-6 py-8 text-center text-sm text-muted">Вопросов нет.</li>}
                {quizzes.map((q) => (
                  <li key={q.id} className="flex items-center gap-4 border-b border-[#ece9e2] px-6 py-3.5 last:border-b-0">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] tracking-[1px] text-gold">{q.surah.toUpperCase()}</span>
                      <p lang="ar" dir="rtl" className="truncate text-right font-display text-xl text-pine">
                        {q.shown}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteQuiz(q.id)}
                      aria-label={`Удалить вопрос ${q.id}`}
                      className="flex items-center gap-[5px] text-xs text-[#a04939] transition hover:text-[#7d2f21]"
                    >
                      <Icon name="trash" size={17} /> <span className="hidden sm:inline">Удалить</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Форма */}
          <form onSubmit={submit} noValidate className="grid gap-[17px] border border-line bg-paper p-6 lg:sticky lg:top-24">
            <div className="flex items-center gap-3 border-b border-line pb-[17px]">
              <span className="grid size-[37px] place-items-center bg-pine text-white">
                <Icon name="plus" />
              </span>
              <div>
                <h2 className="font-display text-[22px] font-normal text-pine">Новый урок</h2>
                <p className="text-[11px] text-[#98a09c]">Добавьте материал в программу</p>
              </div>
            </div>

            <label className="grid gap-[7px] text-xs font-bold text-pine">
              Название урока
              <input
                ref={titleRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например, Правила Мадда"
                aria-invalid={error ? true : undefined}
                className={field}
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-[7px] text-xs font-bold text-pine">
                Категория
                <select value={category} onChange={(e) => setCategory(e.target.value as LessonCategory)} className={field}>
                  <option>Таджвид</option>
                  <option>Хифз</option>
                  <option>Чтение</option>
                </select>
              </label>
              <label className="grid gap-[7px] text-xs font-bold text-pine">
                Статус
                <select value={status} onChange={(e) => setStatus(e.target.value as LessonStatus)} className={field}>
                  <option>Опубликован</option>
                  <option>Черновик</option>
                </select>
              </label>
            </div>

            <label className="grid gap-[7px] text-xs font-bold text-pine">
              Арабская буква или знак (необязательно)
              <input
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                maxLength={3}
                dir="rtl"
                lang="ar"
                placeholder="مـ"
                className={`${field} font-display text-lg`}
              />
            </label>

            <label className="grid gap-[7px] text-xs font-bold text-pine">
              Краткое описание
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="О чем этот урок?"
                className={`${field} resize-y`}
              />
            </label>

            {error && (
              <p role="alert" className="text-xs text-[#9a3e2b]">
                {error}
              </p>
            )}

            <button type="submit" className={btnPine}>
              Создать урок <Icon name="arrow" size={17} />
            </button>

            {notice ? (
              <p role="status" className="border-l-[3px] border-pine bg-[#eef5f1] px-3 py-2 text-xs text-pine">
                {notice}
              </p>
            ) : (
              <p className="text-center text-[11px] text-[#98a09c]">
                Уроки категории «Таджвид» со статусом «Опубликован» сразу появятся на странице «Таджвид и Практика».
              </p>
            )}
          </form>
        </section>
      </Container>
    </main>
  );
}
