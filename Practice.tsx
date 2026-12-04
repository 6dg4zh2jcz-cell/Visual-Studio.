import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { btnPine, Container, PageIntro } from "../components/ui";
import { ayahAudioUrl } from "../hooks/useAyahPlayer";
import type { Lesson } from "../data";
import { useStore } from "../store";

/* ───────────── Таджвид: раскрывающиеся карточки ───────────── */

function TajweedCard({ lesson, open, onToggle }: { lesson: Lesson; open: boolean; onToggle: () => void }) {
  const isNew = Date.now() - lesson.createdAt < 24 * 60 * 60 * 1000;
  const pill = lesson.progress ? "В ПРОЦЕССЕ" : isNew ? "НОВЫЙ УРОК" : "УРОК";
  const panelId = `lesson-panel-${lesson.id}`;

  return (
    <div
      className={`mb-[13px] border transition-all duration-200 ${
        open
          ? "border-pine bg-pine text-white shadow-[0_10px_30px_rgba(17,65,52,0.12)]"
          : "border-line bg-paper text-ink hover:border-pine/45 hover:shadow-[0_10px_30px_rgba(17,65,52,0.06)]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="grid min-h-[152px] w-full grid-cols-[64px_1fr_auto] items-center gap-[18px] p-4 text-left sm:grid-cols-[82px_1fr_auto] sm:p-[22px]"
      >
        <div
          lang="ar"
          className={`grid h-[75px] w-[60px] place-items-center font-display text-[38px] sm:h-[88px] sm:w-[72px] sm:text-[42px] ${
            open ? "bg-white/10 text-[#e9bd70]" : "bg-[#f4ead8] text-gold"
          }`}
        >
          {lesson.symbol}
        </div>

        <div className="min-w-0">
          <span className={`text-[10px] tracking-[1px] ${open ? "text-[#e9bd70]" : "text-[#9ba29f]"}`}>{pill}</span>
          <h3 className="mt-[7px] mb-0.5 font-display text-[22px] leading-tight font-normal">{lesson.title}</h3>
          <p className={`line-clamp-1 text-xs ${open ? "text-white/55" : "text-[#809089]"}`}>
            {lesson.summary ?? lesson.description}
          </p>

          {lesson.progress ? (
            <div className="mt-[17px] flex items-center gap-[11px]">
              <span className={`h-[3px] flex-1 ${open ? "bg-white/20" : "bg-pine/15"}`}>
                <i
                  className="block h-full bg-gold not-italic"
                  style={{ width: `${(lesson.progress.done / lesson.progress.total) * 100}%` }}
                />
              </span>
              <b className={`text-[10px] ${open ? "text-white/60" : "text-[#8b948f]"}`}>
                {lesson.progress.done} / {lesson.progress.total}
              </b>
            </div>
          ) : (
            <div className={`mt-[17px] flex gap-5 text-[11px] ${open ? "text-white/55" : "text-[#8b948f]"}`}>
              <span>~ {lesson.minutes} минут</span>
              {lesson.students > 0 && <span>{lesson.students} учеников</span>}
            </div>
          )}
        </div>

        <Icon name="chevron" className={`transition-transform duration-300 ${open ? "rotate-90" : ""}`} />
      </button>

      {/* плавное раскрытие через grid-template-rows */}
      <div
        id={panelId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-white/15 px-4 pt-4 pb-5 sm:px-[22px]">
            <p className="text-[13px] leading-relaxed text-white/80">{lesson.description}</p>
            {lesson.details && lesson.details.length > 0 && (
              <ol className="mt-4 grid gap-3">
                {lesson.details.map((d, i) => (
                  <li key={d.title} className="grid grid-cols-[26px_1fr] gap-3">
                    <span className="grid size-[22px] place-items-center rounded-full bg-white/10 text-[10px] font-bold text-[#e9bd70]">
                      {i + 1}
                    </span>
                    <div>
                      <strong className="text-[13px] text-[#e9bd70]">{d.title}</strong>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/70">{d.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TajweedColumn() {
  const { lessons } = useStore();
  const tajweed = lessons.filter((l) => l.category === "Таджвид" && l.status === "Опубликован");
  const [openId, setOpenId] = useState<number | null>(() => tajweed[0]?.id ?? null);

  return (
    <div className="min-w-0">
      <div className="mb-[18px] flex min-h-[58px] items-center gap-3.5">
        <span className="grid size-11 place-items-center rounded-[4px] bg-[#dbeae4] font-display text-[22px] text-pine">
          ض
        </span>
        <div className="grid gap-[3px]">
          <span className="text-[10px] font-bold tracking-[1.2px] text-gold">УРОКИ ТАДЖВИДА</span>
          <h2 className="font-display text-[23px] font-normal text-pine">Правильное произношение</h2>
        </div>
      </div>

      {tajweed.length === 0 && (
        <div className="mb-[13px] border border-dashed border-line bg-paper p-6 text-sm text-muted">
          Опубликованных уроков по таджвиду пока нет. Добавьте урок в разделе «Админка».
        </div>
      )}

      {tajweed.map((lesson) => (
        <TajweedCard
          key={lesson.id}
          lesson={lesson}
          open={openId === lesson.id}
          onToggle={() => setOpenId(openId === lesson.id ? null : lesson.id)}
        />
      ))}

      <div className="flex gap-3.5 border-l-[3px] border-gold bg-[#f2eadc] px-5 py-[17px]">
        <span className="font-display text-2xl text-gold">ء</span>
        <div>
          <strong className="text-xs text-pine">Совет преподавателя</strong>
          <p className="mt-[3px] text-xs leading-normal text-[#777f7b]">
            Слушайте аят несколько раз и повторяйте вслух, обращая внимание на махрадж каждой буквы.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Хифз: тренажёр памяти ───────────── */

function QuizCard() {
  const { quizzes, recordAnswer } = useStore();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [verseVisible, setVerseVisible] = useState(true);
  const [listening, setListening] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const q = quizzes[index];
  const answered = selected !== null;
  const isLast = index + 1 >= quizzes.length;

  const stopAudio = () => {
    audioRef.current?.pause();
    setListening(false);
  };

  // Останавливаем звук при размонтировании.
  useEffect(
    () => () => {
      audioRef.current?.pause();
    },
    [],
  );

  const choose = (i: number) => {
    if (answered || !q) return;
    const correct = i === q.correct;
    setSelected(i);
    if (correct) setScore((s) => s + 1);
    recordAnswer(correct);
  };

  const next = () => {
    stopAudio();
    if (isLast) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setVerseVisible(true);
  };

  const restart = () => {
    stopAudio();
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setVerseVisible(true);
  };

  const toggleListen = () => {
    if (!q?.ref) return;
    if (listening) return stopAudio();
    const audio = (audioRef.current ??= new Audio());
    audio.src = ayahAudioUrl(q.ref.surah, q.ref.ayah);
    audio.onended = () => setListening(false);
    audio.onerror = () => setListening(false);
    setListening(true);
    audio.play().catch((e: unknown) => {
      if (!(e instanceof DOMException && e.name === "AbortError")) setListening(false);
    });
  };

  const toggleVerse = () => {
    stopAudio();
    setVerseVisible((v) => !v);
  };

  return (
    <div className="min-w-0">
      <div className="mb-[18px] flex min-h-[58px] items-center gap-3.5">
        <span className="grid size-11 place-items-center rounded-[4px] bg-gold-soft text-gold">
          <Icon name="book" />
        </span>
        <div className="grid gap-[3px]">
          <span className="text-[10px] font-bold tracking-[1.2px] text-gold">ПРАКТИКА ХИФЗА</span>
          <h2 className="font-display text-[23px] font-normal text-pine">Проверьте свою память</h2>
        </div>
        {quizzes.length > 0 && !finished && (
          <span className="ml-auto text-[11px] text-[#8b958f]">
            {index + 1} из {quizzes.length}
          </span>
        )}
      </div>

      <div className="border border-line bg-paper p-[18px] shadow-[0_16px_45px_rgba(20,58,47,0.06)] sm:p-[27px]">
        {quizzes.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            Вопросов для тренажёра пока нет. Верните их кнопкой «Сбросить данные» в разделе «Админка».
          </p>
        ) : finished ? (
          <div className="py-8 text-center">
            <span className="text-[10px] font-bold tracking-[1.3px] text-gold">РЕЗУЛЬТАТ</span>
            <p className="mt-2 font-display text-5xl text-pine">
              {score} / {quizzes.length}
            </p>
            <p className="mt-2 text-sm text-muted">
              {score === quizzes.length
                ? "Отлично! Все ответы верные."
                : score >= quizzes.length / 2
                  ? "Хороший результат. Повторите аяты, где были ошибки."
                  : "Продолжайте повторять — результат обязательно вырастет."}
            </p>
            <button type="button" onClick={restart} className={`${btnPine} mt-6`}>
              Пройти заново <Icon name="refresh" size={17} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold tracking-[1.3px] text-gold">СУРА {q.surah.toUpperCase()}</span>
                <p className="mt-[5px] text-xs text-[#8b948f]">Продолжите следующий аят</p>
              </div>
              <button
                type="button"
                onClick={toggleVerse}
                aria-pressed={!verseVisible}
                className="flex items-center gap-[7px] border border-line px-[11px] py-2 text-[11px] font-bold whitespace-nowrap text-pine transition hover:bg-sand"
              >
                <Icon name={verseVisible ? "eyeoff" : "eye"} size={17} />
                {verseVisible ? "Скрыть аят" : "Показать аят"}
              </button>
            </div>

            <div
              lang="ar"
              dir="rtl"
              className={`relative my-[22px] flex min-h-[120px] items-center justify-center border border-[#e5dfd3] bg-sand px-6 text-center font-display text-2xl transition-colors sm:text-[30px] ${
                verseVisible ? "text-pine" : "tracking-[8px] text-[#c6baaa] select-none"
              }`}
            >
              {verseVisible ? q.shown : "•••• ••••• ••••• •••••"}
              {q.ref && (
                <button
                  type="button"
                  onClick={toggleListen}
                  disabled={!verseVisible}
                  aria-label={listening ? "Остановить" : "Прослушать"}
                  aria-pressed={listening}
                  className={`absolute bottom-3 left-[13px] grid size-[30px] place-items-center rounded-full transition disabled:opacity-40 ${
                    listening ? "bg-gold text-white" : "bg-white text-gold"
                  }`}
                >
                  <Icon name={listening ? "pause" : "volume"} size={18} />
                </button>
              )}
            </div>

            <div className="grid gap-2" role="group" aria-label="Варианты ответа">
              <span className="mb-[5px] text-[10px] font-bold tracking-[1.3px] text-gold">КАКОЙ АЯТ ИДЁТ СЛЕДУЮЩИМ?</span>
              {q.options.map((option, i) => {
                const isCorrect = answered && i === q.correct;
                const isWrong = answered && i === selected && i !== q.correct;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => choose(i)}
                    disabled={answered}
                    className={`grid min-h-[53px] grid-cols-[28px_1fr_auto] items-center gap-2 border px-[15px] py-2 text-left transition-colors disabled:cursor-default ${
                      isCorrect
                        ? "border-pine bg-[#eef5f1] text-pine"
                        : isWrong
                          ? "border-[#b75945] bg-[#fbf1ef] text-[#9a3e2b]"
                          : answered
                            ? "border-line bg-transparent text-ink/50"
                            : "border-line bg-transparent text-ink hover:border-pine/40 hover:bg-sand"
                    }`}
                  >
                    <span className="grid size-6 place-items-center rounded-full bg-[#f0eee8] text-[10px] font-bold text-ink">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <b lang="ar" dir="rtl" className="text-right font-display text-xl font-normal">
                      {option}
                    </b>
                    <span className="w-[18px]">
                      {isCorrect && <Icon name="check" size={18} />}
                      {isWrong && <Icon name="x" size={18} />}
                    </span>
                  </button>
                );
              })}
            </div>

            <p role="status" aria-live="polite" className="mt-3 min-h-5 text-xs text-muted">
              {answered && (selected === q.correct ? "Верно! Так и есть." : "Неверно — правильный ответ выделен зелёным.")}
            </p>

            <button type="button" onClick={next} disabled={!answered} className={`${btnPine} mt-2 w-full`}>
              {isLast ? "Завершить тест" : "Следующий вопрос"} <Icon name="arrow" size={17} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────── Страница ───────────── */

export default function Practice() {
  return (
    <main>
      <PageIntro
        eyebrow="УЧИТЕСЬ ОСОЗНАННО"
        title="Таджвид и Практика"
        subtitle="Совершенствуйте произношение и укрепляйте запоминание через регулярную практику."
      >
        <div className="flex w-full items-center gap-[25px] overflow-x-auto border border-[#e5dfd3] bg-sand px-[22px] py-4 md:w-auto">
          <div className="grid border-r border-[#dcd6ca] pr-6">
            <small className="text-[10px] font-bold tracking-[1.2px] text-gold">СЕРИЯ ЗАНЯТИЙ</small>
            <strong className="font-display text-[19px] font-normal whitespace-nowrap text-pine">12 дней</strong>
          </div>
          <div className="flex gap-3">
            {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d, i) => (
              <span key={d} className="grid gap-[5px] text-center text-[10px] text-[#8e9792]">
                <i
                  className={`grid size-[22px] place-items-center rounded-full border text-[10px] not-italic ${
                    i < 5
                      ? "border-pine bg-pine text-white"
                      : i === 5
                        ? "border-2 border-gold text-gold"
                        : "border-[#d7d5ce]"
                  }`}
                >
                  {i < 5 ? "✓" : i + 1}
                </i>
                {d}
              </span>
            ))}
          </div>
        </div>
      </PageIntro>

      <Container>
        <section className="mb-20 grid gap-9 lg:grid-cols-[0.86fr_1.14fr]">
          <TajweedColumn />
          <QuizCard />
        </section>
      </Container>
    </main>
  );
}
