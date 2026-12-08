import React, { useState, useEffect, useRef } from 'react';

const DEFAULT_EXERCISES = [
  // Грудь
  { name: 'Жим лёжа', group: 'Грудь' },
  { name: 'Жим штанги лёжа', group: 'Грудь' },
  { name: 'Жим гантелей лёжа', group: 'Грудь' },
  { name: 'Жим гантелей на наклонной скамье (30°)', group: 'Грудь' },
  { name: 'Жим штанги на наклонной скамье', group: 'Грудь' },
  { name: 'Наклонный жим штанги', group: 'Грудь' },
  { name: 'Отжимания на брусьях', group: 'Грудь' },
  { name: 'Бабочка', group: 'Грудь' },
  { name: 'Сведение рук в кроссовере', group: 'Грудь' },
  { name: 'Разводка гантелей лёжа', group: 'Грудь' },
  // Спина
  { name: 'Подтягивания строгие', group: 'Спина' },
  { name: 'Подтягивания широким хватом', group: 'Спина' },
  { name: 'Подтягивания с весом', group: 'Спина' },
  { name: 'Тяга верхнего блока', group: 'Спина' },
  { name: 'Тяга верхнего блока к груди', group: 'Спина' },
  { name: 'Тяга горизонтального блока', group: 'Спина' },
  { name: 'Тяга штанги в наклоне', group: 'Спина' },
  { name: 'Тяга гантели в наклоне', group: 'Спина' },
  { name: 'Становая тяга', group: 'Спина' },
  { name: 'Гиперэкстензия с блином', group: 'Спина' },
  { name: 'Гиперэкстензия', group: 'Спина' },
  // Ноги
  { name: 'Приседания со штангой', group: 'Ноги' },
  { name: 'Жим ногами в платформе', group: 'Ноги' },
  { name: 'Жим ногами в тренажёре', group: 'Ноги' },
  { name: 'Румынская тяга', group: 'Ноги' },
  { name: 'Выпады с гантелями', group: 'Ноги' },
  { name: 'Разгибание ног сидя', group: 'Ноги' },
  { name: 'Сгибания ног', group: 'Ноги' },
  { name: 'Сгибание ног лёжа', group: 'Ноги' },
  { name: 'Подъём на носки стоя', group: 'Ноги' },
  // Плечи и предплечья
  { name: 'Армейский жим стоя', group: 'Плечи' },
  { name: 'Жим гантелей сидя', group: 'Плечи' },
  { name: 'Махи гантелями в стороны', group: 'Плечи' },
  { name: 'Махи гантелями в наклоне', group: 'Плечи' },
  { name: 'Махи в наклоне (задняя дельта)', group: 'Плечи' },
  { name: 'Тяга штанги к подбородку', group: 'Плечи' },
  { name: 'Отведения в тренажёре (бабочка)', group: 'Плечи' },
  { name: 'Скручивания штанги кистями на запястья', group: 'Предплечья' },
  // Руки
  { name: 'Подъём на бицепс со штангой', group: 'Руки' },
  { name: 'Подъём на бицепс с гантелями', group: 'Руки' },
  { name: 'Подъём гантелей на бицепс (молотки)', group: 'Руки' },
  { name: 'Подъём на бицепс на скамье Скотта', group: 'Руки' },
  { name: 'Французский жим лёжа', group: 'Руки' },
  { name: 'Трицепс в блоке', group: 'Руки' },
  { name: 'Разгибание рук на верхнем блоке', group: 'Руки' },
  { name: 'Жим лёжа узким хватом', group: 'Руки' },
  // Пресс и база
  { name: 'Пресс', group: 'Пресс' },
  { name: 'Скручивания на пресс', group: 'Пресс' },
  { name: 'Подъём ног в висе', group: 'Пресс' },
  { name: 'Планка (сек)', group: 'Пресс' },
];

const makeSets = (prefix, count, weight, reps) =>
  Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-${i + 1}`,
    weight,
    reps,
    done: false,
    isWarmup: false,
  }));

const INITIAL_PROGRAMS = [];

function migratePrograms(savedPrograms) {
  const source = Array.isArray(savedPrograms) ? savedPrograms : [];
  const renameMap = {
    'Разгибания на трицепс в блоке / отжимания': 'Трицепс в блоке',
    'Разгибание рук на верхнем блоке': 'Трицепс в блоке',
    'Разгибание рук на блоке / брусья': 'Трицепс в блоке',
    'Трицепс на блоке': 'Трицепс в блоке',
    '«Бабочка»': 'Бабочка',
    'Сведение рук в тренажёре': 'Бабочка',
    'Сведение рук в тренажере': 'Бабочка',
    'Подъём штанги на бицепс': 'Подъём на бицепс со штангой',
    'Сгибание рук со штангой': 'Подъём на бицепс со штангой',
    'Сгибание рук с гантелями': 'Подъём на бицепс с гантелями',
    'Подъём гантелей на бицепс': 'Подъём на бицепс с гантелями',
  };
  return source.map((day) => ({
    ...day,
    exercises: (day.exercises || []).map((exercise) => ({
      ...exercise,
      name: renameMap[exercise.name] || exercise.name,
    })),
  }));
}

const EMPTY_DAY = { id: '__empty__', name: 'Моя тренировка', restSec: 90, exercises: [] };

function Snowfall() {
  const flakes = useRef(
    Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${(i * 37) % 100}%`,
      size: 3 + (i % 4),
      duration: 6 + (i % 7),
      delay: -(i * 0.7),
      opacity: 0.25 + (i % 5) * 0.12,
    }))
  ).current;

  return (
    <div style={styles.snowContainer} aria-hidden="true">
      <style>{`
        @keyframes gymBroSnowFall {
          0% { transform: translateY(-10vh) translateX(0px); }
          50% { transform: translateY(50vh) translateX(12px); }
          100% { transform: translateY(105vh) translateX(-8px); }
        }
      `}</style>
      {flakes.map((f) => (
        <div
          key={f.id}
          style={{
            position: 'absolute',
            top: 0,
            left: f.left,
            width: f.size,
            height: f.size,
            borderRadius: '50%',
            backgroundColor: '#e0f2fe',
            opacity: f.opacity,
            boxShadow: '0 0 6px rgba(186, 230, 253, 0.8)',
            animation: `gymBroSnowFall ${f.duration}s linear ${f.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

// Двойная прогрессия: если повторы в комфортном диапазоне и не достигнут потолок (12), растим повторы;
// если потолок взят — поднимаем вес на шаг (2.5 кг для тяжёлых/базовых, 1 кг для лёгких) и сбрасываем повторы к 8.
function getSmartGoal(ex, memory) {
  const memSets = memory?.[ex.name];
  const workingSets = (ex.sets || []).filter((s) => !s.isWarmup);
  const baseSets =
    Array.isArray(memSets) && memSets.length > 0
      ? memSets
      : workingSets.map((s) => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || 0 }));

  if (!baseSets.length) {
    return '3 подхода в чистой технике';
  }

  const maxW = Math.max(...baseSets.map((s) => Number(s.weight) || 0));
  const minReps = Math.min(...baseSets.map((s) => Number(s.reps) || 0));
  const avgReps = Math.round(
    baseSets.reduce((sum, s) => sum + (Number(s.reps) || 0), 0) / baseSets.length
  );

  // Свой вес / упражнения без веса
  if (maxW <= 0) {
    const nextBodyReps = (avgReps || 10) + 2;
    return `свой вес × ${nextBodyReps} (добавь +2 повтора)`;
  }

  // Если рабочие повторы ещё не дошли до 12 — лучше растить повторы перед добавлением веса
  if (avgReps < 12 && minReps < 12) {
    const nextReps = (avgReps || 8) + 1;
    return `${maxW} кг × ${nextReps} (растим повторы до 12)`;
  }

  // Повторы закреплены — поднимаем вес
  const step = maxW >= 40 ? 2.5 : 1;
  const nextW = Math.round((maxW + step) * 10) / 10;
  return `${nextW} кг × 8 (шаг веса +${step} кг)`;
}

function getLocalDateKey(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getHistoryDate(entry) {
  if (entry?.timestamp != null && Number.isFinite(Number(entry.timestamp))) return new Date(Number(entry.timestamp));
  if (typeof entry?.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.dateKey)) {
    const [year, month, day] = entry.dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return null;
}

function formatMonthTitle(date) {
  return new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(date);
}

export default function App() {
  const [isNY, setIsNY] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_ny_theme');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [programs, setPrograms] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_programs_v3');
    try {
      return migratePrograms(saved ? JSON.parse(saved) : INITIAL_PROGRAMS);
    } catch (error) {
      return migratePrograms(INITIAL_PROGRAMS);
    }
  });

  const [activeDayId, setActiveDayId] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_active_day_v3');
    return saved || '';
  });

  const [customExercises, setCustomExercises] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_custom_ex');
    return saved ? JSON.parse(saved) : [];
  });

  const [exerciseMemory, setExerciseMemory] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_ex_memory');
    return saved ? JSON.parse(saved) : {};
  });

  const [prs, setPrs] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_prs');
    return saved ? JSON.parse(saved) : {};
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('gymbro_web_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [tab, setTab] = useState('workout');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => getLocalDateKey());
  const [selectedExercise, setSelectedExercise] = useState('');
  const [timerEndAt, setTimerEndAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timerLabel, setTimerLabel] = useState('');

  const [showAddEx, setShowAddEx] = useState(false);
  const [exQuery, setExQuery] = useState('');
  const [toast, setToast] = useState(null);

  const audioCtxRef = useRef(null);
  const alertFiredForEndRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const notificationTimeoutRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('gymbro_web_ny_theme', JSON.stringify(isNY));
  }, [isNY]);

  useEffect(() => {
    localStorage.setItem('gymbro_web_programs_v3', JSON.stringify(programs));
  }, [programs]);

  useEffect(() => {
    localStorage.setItem('gymbro_web_active_day_v3', activeDayId);
  }, [activeDayId]);

  useEffect(() => {
    localStorage.setItem('gymbro_web_custom_ex', JSON.stringify(customExercises));
  }, [customExercises]);

  useEffect(() => {
    localStorage.setItem('gymbro_web_ex_memory', JSON.stringify(exerciseMemory));
  }, [exerciseMemory]);

  useEffect(() => {
    localStorage.setItem('gymbro_web_prs', JSON.stringify(prs));
  }, [prs]);

  useEffect(() => {
    localStorage.setItem('gymbro_web_history', JSON.stringify(history));
  }, [history]);

  const unlockAudio = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch (e) {}
  };

  const playTimerAlert = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([300, 140, 300, 140, 550]);
      }
    } catch (e) {}

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const sequence = [
        { freq: 880, offset: 0, dur: 0.16 },
        { freq: 1174.66, offset: 0.19, dur: 0.22 },
        { freq: 880, offset: 0.52, dur: 0.16 },
        { freq: 1174.66, offset: 0.71, dur: 0.22 },
        { freq: 1318.5, offset: 1.04, dur: 0.32 },
      ];

      const baseTime = ctx.currentTime + 0.02;
      sequence.forEach(({ freq, offset, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, baseTime + offset);

        gain.gain.setValueAtTime(0.0001, baseTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.35, baseTime + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, baseTime + offset + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(baseTime + offset);
        osc.stop(baseTime + offset + dur + 0.02);
      });
    } catch (e) {}
  };


  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (timerEndAt === null) {
      setSecondsLeft(0);
      return undefined;
    }

    const activeTarget = timerEndAt;
    const update = () => {
      const remaining = Math.ceil((activeTarget - Date.now()) / 1000);
      if (remaining <= 0) {
        if (alertFiredForEndRef.current !== activeTarget) {
          alertFiredForEndRef.current = activeTarget;
          setSecondsLeft(0);
          setTimerEndAt(null);
          playTimerAlert();
          triggerToast('🔥 Время вышло! Начинай следующий подход');
        }
        return;
      }
      setSecondsLeft(remaining);
    };

    update();
    timerIntervalRef.current = setInterval(update, 250);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') update();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [timerEndAt]);

  const scheduleTimerNotification = (targetTime, exerciseName) => {
    if (notificationTimeoutRef.current) window.clearTimeout(notificationTimeoutRef.current);
    notificationTimeoutRef.current = null;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const show = () => {
      if (Notification.permission === 'granted') {
        try {
          new Notification('🔥 Отдых окончен — пора жать!', {
            body: exerciseName
              ? `Начинай следующий подход: ${exerciseName}`
              : 'Время вышло, возвращайся к снаряду!',
            tag: 'gymbro-rest-timer',
          });
        } catch (e) {}
      }
    };
    const delay = Math.max(0, targetTime - Date.now());
    if (Notification.permission === 'granted') {
      notificationTimeoutRef.current = window.setTimeout(show, delay);
    } else if (Notification.permission === 'default') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') notificationTimeoutRef.current = window.setTimeout(show, delay);
      }).catch(() => {});
    }
  };

  const startRestTimer = (sec, exerciseName = '') => {
    unlockAudio();
    const parsedSec = Number(sec);
    const safeSec = Number.isFinite(parsedSec) && parsedSec > 0 ? parsedSec : 90;
    const targetTime = Date.now() + safeSec * 1000;
    alertFiredForEndRef.current = null;
    setTimerEndAt(targetTime);
    setTimerLabel(exerciseName);
    setSecondsLeft(safeSec);
    scheduleTimerNotification(targetTime, exerciseName);
  };

  const stopRestTimer = () => {
    if (notificationTimeoutRef.current) window.clearTimeout(notificationTimeoutRef.current);
    notificationTimeoutRef.current = null;
    alertFiredForEndRef.current = null;
    setTimerEndAt(null);
    setSecondsLeft(0);

  };

  const adjustTimer = (deltaSec) => {
    if (!timerEndAt) return;
    unlockAudio();
    const newEnd = timerEndAt + deltaSec * 1000;
    const remaining = Math.ceil((newEnd - Date.now()) / 1000);
    if (remaining <= 0) {
      stopRestTimer();
    } else {
      alertFiredForEndRef.current = null;
      setTimerEndAt(newEnd);
      setSecondsLeft(remaining);
      scheduleTimerNotification(newEnd, timerLabel);
    }
  };

  const activeDay = programs.find((p) => p.id === activeDayId) || programs[0] || EMPTY_DAY;

  const updateActiveDay = (updater) => {
    if (!programs.length || activeDay.id === EMPTY_DAY.id) return;
    setPrograms((prev) =>
      prev.map((day) => (day.id === activeDay.id ? updater(day) : day))
    );
  };

  const toggleSetDone = (exId, setId) => {
    unlockAudio();

    // Read the current exercise/set before updating React state. Do not put
    // side effects (timer, memory, PRs) inside a state updater: React may
    // execute that updater later or more than once in development mode.
    const day = programs.find((item) => item.id === activeDayId);
    const exercise = day?.exercises?.find((item) => item.id === exId);
    const setToToggle = exercise?.sets?.find((item) => item.id === setId);
    if (!day || !exercise || !setToToggle) return;

    const nextDone = !setToToggle.done;
    const completedSet = { ...setToToggle, done: nextDone };

    setPrograms((prev) =>
      prev.map((programDay) => {
        if (programDay.id !== activeDayId) return programDay;
        return {
          ...programDay,
          exercises: programDay.exercises.map((item) => {
            if (item.id !== exId) return item;
            return {
              ...item,
              sets: item.sets.map((set) =>
                set.id === setId ? { ...set, done: nextDone } : set
              ),
            };
          }),
        };
      })
    );

    // Keep the exercise memory in sync with the current working sets.
    const updatedSets = exercise.sets.map((set) =>
      set.id === setId ? { ...set, done: nextDone } : set
    );
    const workingSets = updatedSets.filter((set) => !set.isWarmup);
    if (workingSets.length > 0) {
      setExerciseMemory((prevMem) => ({
        ...prevMem,
        [exercise.name]: workingSets.map((set) => ({
          weight: Number(set.weight) || 0,
          reps: Number(set.reps) || 0,
        })),
      }));
    }

    // Start the rest timer only when a set is checked as completed.
    if (nextDone) {
      startRestTimer(day.restSec || 90, exercise.name);

      if (!completedSet.isWarmup) {
        const w = Number(completedSet.weight) || 0;
        const r = Number(completedSet.reps) || 0;
        const vol = w * r;
        const currentPr = prs[exercise.name] || { maxWeight: 0, maxVolume: 0 };

        if (w > 0 && (w > currentPr.maxWeight || vol > currentPr.maxVolume)) {
          setPrs((prev) => ({
            ...prev,
            [exercise.name]: {
              maxWeight: Math.max(w, currentPr.maxWeight),
              maxVolume: Math.max(vol, currentPr.maxVolume),
              updatedAt: new Date().toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'short',
              }),
            },
          }));
          triggerToast(`🏆 Рекорд: «${exercise.name}» — ${w} кг × ${r}`);
        }
      }
    }
  };

  const updateSetField = (exId, setId, field, value) => {
    const numVal = value === '' ? '' : Math.max(0, Number(value));
    updateActiveDay((day) => ({
      ...day,
      exercises: day.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: numVal } : s)),
        };
      }),
    }));
  };

  const addWorkingSet = (exId) => {
    updateActiveDay((day) => ({
      ...day,
      exercises: day.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        const last = ex.sets[ex.sets.length - 1] || { weight: 20, reps: 10 };
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              id: `s-${Date.now()}-${Math.random()}`,
              weight: last.weight,
              reps: last.reps,
              done: false,
              isWarmup: false,
            },
          ],
        };
      }),
    }));
  };

  // Ровно 1 разминочный подход
  const addWarmupSet = (exId) => {
    updateActiveDay((day) => ({
      ...day,
      exercises: day.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        const firstWorking = ex.sets.find((s) => !s.isWarmup) || ex.sets[0];
        const baseWeight = Number(firstWorking?.weight) || 0;
        const warmupWeight =
          baseWeight > 20 ? Math.round((baseWeight * 0.5) / 2.5) * 2.5 : Math.round(baseWeight * 0.5);

        const warmupSet = {
          id: `w-${Date.now()}-${Math.random()}`,
          weight: warmupWeight,
          reps: 10,
          done: false,
          isWarmup: true,
        };
        return {
          ...ex,
          sets: [warmupSet, ...ex.sets],
        };
      }),
    }));
    triggerToast('🔥 Добавлен 1 разминочный подход');
  };

  const removeSet = (exId, setId) => {
    updateActiveDay((day) => ({
      ...day,
      exercises: day.exercises.map((ex) => {
        if (ex.id !== exId) return ex;
        return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
      }),
    }));
  };

  const removeExercise = (exId) => {
    updateActiveDay((day) => ({
      ...day,
      exercises: day.exercises.filter((ex) => ex.id !== exId),
    }));
  };

  const handleSelectExercise = (name) => {
    const cleanName = name.trim();
    if (!cleanName) return;

    const existsInDefault = DEFAULT_EXERCISES.some(
      (e) => e.name.toLowerCase() === cleanName.toLowerCase()
    );
    const existsInCustom = customExercises.some(
      (e) => e.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (!existsInDefault && !existsInCustom) {
      setCustomExercises((prev) => [{ name: cleanName, group: 'Своё' }, ...prev]);
    }

    const memorizedSets = exerciseMemory[cleanName];
    const initialSets =
      memorizedSets && memorizedSets.length > 0
        ? memorizedSets.map((m, idx) => ({
            id: `s-${Date.now()}-${idx}`,
            weight: m.weight,
            reps: m.reps,
            done: false,
            isWarmup: false,
          }))
        : [
            { id: `s-${Date.now()}-1`, weight: 20, reps: 10, done: false, isWarmup: false },
            { id: `s-${Date.now()}-2`, weight: 20, reps: 10, done: false, isWarmup: false },
            { id: `s-${Date.now()}-3`, weight: 20, reps: 10, done: false, isWarmup: false },
          ];

    updateActiveDay((day) => ({
      ...day,
      exercises: [
        ...day.exercises,
        {
          id: `ex-${Date.now()}`,
          name: cleanName,
          sets: initialSets,
        },
      ],
    }));

    setExQuery('');
    setShowAddEx(false);
  };

  const finishWorkout = () => {
    if (!programs.length || !activeDay.exercises.length) return;
    let totalTonnage = 0;
    let totalSets = 0;

    activeDay.exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        if (s.done && !s.isWarmup) {
          totalSets += 1;
          totalTonnage += (Number(s.weight) || 0) * (Number(s.reps) || 0);
        }
      });
    });

    if (totalSets === 0) {
      triggerToast('Отметь хотя бы один выполненный подход');
      return;
    }

    const finishedAt = Date.now();
    const finishedDate = new Date(finishedAt);
    const entry = {
      id: `hist-${finishedAt}`,
      timestamp: finishedAt,
      dateKey: getLocalDateKey(finishedDate),
      date: finishedDate.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      dayName: activeDay.name,
      setsCount: totalSets,
      tonnage: totalTonnage,
      exercises: activeDay.exercises
        .map((ex) => ({
          name: ex.name,
          sets: ex.sets
            .filter((set) => set.done && !set.isWarmup)
            .map((set) => ({
              weight: Number(set.weight) || 0,
              reps: Number(set.reps) || 0,
            })),
        }))
        .filter((ex) => ex.sets.length > 0),
    };
    setSelectedCalendarDate(entry.dateKey);

    setHistory((prev) => [entry, ...prev]);
    stopRestTimer();

    updateActiveDay((day) => ({
      ...day,
      exercises: day.exercises.map((ex) => ({
        ...ex,
        sets: ex.sets.map((s) => ({ ...s, done: false })),
      })),
    }));

    triggerToast('🎄 Тренировка завершена');
  };

  const addNewDay = () => {
    const title = prompt('Название тренировочного дня (например, Суббота · Добивка):');
    if (!title || !title.trim()) return;
    const newDay = {
      id: `day-${Date.now()}`,
      name: title.trim(),
      restSec: 90,
      exercises: [],
    };
    setPrograms((prev) => [...prev, newDay]);
    setActiveDayId(newDay.id);
  };

  const resetDefaultSchedule = () => {
    setPrograms([]);
    setActiveDayId('');
    triggerToast('Расписание очищено');
  };

  const exportBackup = () => {
    const data = {
      programs,
      customExercises,
      exerciseMemory,
      prs,
      history,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gymbro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.programs) setPrograms(parsed.programs);
        if (parsed.customExercises) setCustomExercises(parsed.customExercises);
        if (parsed.exerciseMemory) setExerciseMemory(parsed.exerciseMemory);
        if (parsed.prs) setPrs(parsed.prs);
        if (parsed.history) setHistory(parsed.history);
        triggerToast('✅ База восстановлена');
      } catch {
        triggerToast('❌ Ошибка чтения бэкапа');
      }
    };
    reader.readAsText(file);
  };

  const allCatalog = [...customExercises, ...DEFAULT_EXERCISES];
  const filteredCatalog = allCatalog.filter((item) =>
    item.name.toLowerCase().includes(exQuery.toLowerCase().trim())
  );

  const theme = isNY
    ? {
        bg: '#08121e',
        card: 'rgba(15, 29, 46, 0.92)',
        cardBorder: 'rgba(125, 211, 252, 0.22)',
        accent: '#ef4444',
        accentSecondary: '#38bdf8',
        gold: '#fbbf24',
        text: '#f8fafc',
        muted: '#94a3b8',
        inputBg: '#0b192c',
      }
    : {
        bg: '#09090b',
        card: '#141417',
        cardBorder: '#27272a',
        accent: '#f97316',
        accentSecondary: '#3b82f6',
        gold: '#eab308',
        text: '#fafafa',
        muted: '#a1a1aa',
        inputBg: '#09090b',
      };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Прогресс тренировки: сколько упражнений выполнено полностью из программы + общий % готовности
  const totalExercisesCount = activeDay.exercises.length;
  const completedExercisesCount = activeDay.exercises.filter(
    (ex) => ex.sets.length > 0 && ex.sets.every((s) => s.done)
  ).length;
  const totalSetsAll = activeDay.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const doneSetsAll = activeDay.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.done).length,
    0
  );
  const workoutPercent =
    totalSetsAll > 0 ? Math.round((doneSetsAll / totalSetsAll) * 100) : 0;

  const datedHistory = history
    .map((entry) => ({ ...entry, _date: getHistoryDate(entry) }))
    .filter((entry) => entry._date && !Number.isNaN(entry._date.getTime()));
  const historyByDate = datedHistory.reduce((acc, entry) => {
    const key = entry.dateKey || getLocalDateKey(entry._date);
    acc[key] = [...(acc[key] || []), entry];
    return acc;
  }, {});
  const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const monthDays = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const mondayOffset = (monthStart.getDay() + 6) % 7;
  const calendarCells = [
    ...Array(mondayOffset).fill(null),
    ...Array.from({ length: monthDays }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);
  const selectedDaySessions = historyByDate[selectedCalendarDate] || [];
  const today = new Date();
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const sumStats = (entries) => ({
    workouts: entries.length,
    sets: entries.reduce((sum, entry) => sum + (Number(entry.setsCount) || 0), 0),
    tonnage: entries.reduce((sum, entry) => sum + (Number(entry.tonnage) || 0), 0),
  });
  const weekStats = sumStats(datedHistory.filter((entry) => entry._date >= weekStart && entry._date < weekEnd));
  const monthStats = sumStats(datedHistory.filter((entry) => entry._date >= currentMonthStart && entry._date < currentMonthEnd));
  const exerciseNames = [...new Set(datedHistory.flatMap((entry) => (entry.exercises || []).map((ex) => ex.name)))];
  const activeExerciseName = exerciseNames.includes(selectedExercise) ? selectedExercise : (exerciseNames[0] || '');
  const exerciseProgress = activeExerciseName
    ? datedHistory
        .filter((entry) => (entry.exercises || []).some((ex) => ex.name === activeExerciseName))
        .sort((a, b) => a._date - b._date)
        .map((entry) => {
          const exercise = entry.exercises.find((ex) => ex.name === activeExerciseName);
          const sets = exercise?.sets || [];
          const maxWeight = Math.max(0, ...sets.map((set) => Number(set.weight) || 0));
          const maxReps = Math.max(0, ...sets.map((set) => Number(set.reps) || 0));
          return {
            date: entry._date,
            label: entry._date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
            value: maxWeight > 0 ? maxWeight : maxReps,
            unit: maxWeight > 0 ? 'кг' : 'повт.',
          };
        })
    : [];
  const chartWidth = 320;
  const chartHeight = 142;
  const chartPadding = 24;
  const chartValues = exerciseProgress.map((point) => point.value);
  const chartMin = chartValues.length ? Math.min(...chartValues) : 0;
  const chartMax = chartValues.length ? Math.max(...chartValues) : 1;
  const chartRange = Math.max(1, chartMax - chartMin);
  const chartPoints = exerciseProgress.map((point, index) => {
    const x = exerciseProgress.length <= 1
      ? chartWidth / 2
      : chartPadding + (index * (chartWidth - chartPadding * 2)) / (exerciseProgress.length - 1);
    const y = chartHeight - chartPadding - ((point.value - chartMin) / chartRange) * (chartHeight - chartPadding * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div style={{ ...styles.app, backgroundColor: theme.bg, color: theme.text }}>
      <style>{`
        @keyframes timerPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.025); }
        }
      `}</style>

      {isNY && <Snowfall />}

      {toast && (
        <div
          style={{
            ...styles.toast,
            borderColor: theme.gold,
            backgroundColor: isNY ? '#0f253c' : '#18181b',
          }}
        >
          {toast}
        </div>
      )}

      <header style={{ ...styles.header, borderBottomColor: theme.cardBorder }}>
        <div style={styles.logoWrap}>
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            {isNY && (
              <span
                style={{
                  position: 'absolute',
                  top: -13,
                  left: -8,
                  fontSize: 18,
                  transform: 'rotate(-18deg)',
                }}
              >
                🎅
              </span>
            )}
            <span style={{ fontWeight: 900, fontSize: 20, letterSpacing: 1 }}>
              Gym<span style={{ color: theme.accent }}>Bro</span>
            </span>
          </div>
          {isNY && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 6,
                backgroundColor: 'rgba(56, 189, 248, 0.16)',
                color: theme.accentSecondary,
                marginLeft: 8,
              }}
            >
              NEW YEAR ❄️
            </span>
          )}
        </div>

        <button
          onClick={() => setIsNY((v) => !v)}
          style={{
            ...styles.nyToggle,
            backgroundColor: isNY ? 'rgba(56, 189, 248, 0.18)' : '#27272a',
            borderColor: isNY ? theme.accentSecondary : '#3f3f46',
            color: theme.text,
          }}
        >
          {isNY ? '❄️ НГ: ВКЛ' : '🌑 Тёмная'}
        </button>
      </header>

      {timerEndAt !== null && (
        <div
          style={{
            ...styles.timerBanner,
            backgroundColor: isNY ? '#0c233a' : '#1c1917',
            borderColor: theme.accent,
            animation: 'timerPulse 1.2s ease-in-out infinite',
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: theme.accentSecondary, fontWeight: 700 }}>
              ⏱ ОТДЫХ {timerLabel ? `· ${timerLabel}` : ''}
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: theme.accent, lineHeight: 1.1 }}>
              {formatTime(secondsLeft)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => adjustTimer(-15)} style={styles.timerBtn}>
              -15с
            </button>
            <button onClick={() => adjustTimer(15)} style={styles.timerBtn}>
              +15с
            </button>
            <button
              onClick={() => {
                stopRestTimer();
                playTimerAlert();
              }}
              style={styles.timerBtn}
              title="Тест сигнала"
            >
              🔔
            </button>
            <button
              onClick={stopRestTimer}
              style={{ ...styles.timerBtn, backgroundColor: theme.accent, color: '#fff' }}
            >
              Скип
            </button>
          </div>
        </div>
      )}

      <main style={styles.main}>
        {tab === 'workout' && (
          <>
            <div style={styles.dayTabs}>
              {programs.map((day) => {
                const active = day.id === activeDay.id;
                return (
                  <button
                    key={day.id}
                    onClick={() => setActiveDayId(day.id)}
                    style={{
                      ...styles.dayChip,
                      backgroundColor: active ? theme.accent : theme.card,
                      borderColor: active ? theme.accent : theme.cardBorder,
                      color: active ? '#fff' : theme.text,
                    }}
                  >
                    {day.name}
                  </button>
                );
              })}
              <button
                onClick={addNewDay}
                style={{
                  ...styles.dayChip,
                  backgroundColor: 'transparent',
                  borderStyle: 'dashed',
                  borderColor: theme.muted,
                  color: theme.muted,
                }}
              >
                + День
              </button>
            </div>

            {!programs.length && (
              <div style={{ ...styles.card, backgroundColor: theme.card, borderColor: theme.cardBorder, marginBottom: 14 }}>
                <div style={{ fontSize: 16, fontWeight: 900, marginBottom: 6 }}>Начнём с нуля 👋</div>
                <div style={{ color: theme.muted, fontSize: 13, lineHeight: 1.5 }}>
                  Создай первый тренировочный день кнопкой «+ День», затем добавь в него упражнения. Здесь пока нет готовой программы.
                </div>
              </div>
            )}

            <div
              style={{
                ...styles.progressCard,
                backgroundColor: theme.card,
                borderColor: theme.cardBorder,
              }}
            >
              <div style={styles.progressTop}>
                <span style={{ fontWeight: 800, fontSize: 13 }}>
                  Прогресс: {completedExercisesCount} / {totalExercisesCount} упр.
                </span>
                <span style={{ fontWeight: 900, fontSize: 15, color: theme.accentSecondary }}>
                  {workoutPercent}%
                </span>
              </div>
              <div style={styles.progressTrack}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${workoutPercent}%`,
                    backgroundColor: workoutPercent === 100 ? '#22c55e' : theme.accentSecondary,
                  }}
                />
              </div>
            </div>

            <div style={{ ...styles.restRow, color: theme.muted }}>
              <span>Отдых:</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {[60, 90, 120, 180].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => updateActiveDay((d) => ({ ...d, restSec: sec }))}
                    style={{
                      ...styles.secChip,
                      backgroundColor: activeDay.restSec === sec ? theme.accentSecondary : theme.card,
                      color: activeDay.restSec === sec ? '#08121e' : theme.text,
                      fontWeight: activeDay.restSec === sec ? 800 : 500,
                    }}
                  >
                    {sec}с
                  </button>
                ))}
              </div>
            </div>

            {activeDay.exercises.map((ex) => {
              const goalText = getSmartGoal(ex, exerciseMemory);

              return (
                <div
                  key={ex.id}
                  style={{
                    ...styles.card,
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                  }}
                >
                  <div style={styles.exHeader}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: 16 }}>{ex.name}</div>
                      <div
                        style={{
                          fontSize: 12,
                          color: theme.accentSecondary,
                          fontWeight: 700,
                          marginTop: 3,
                        }}
                      >
                        Цель: {goalText}
                      </div>
                    </div>
                    <button
                      onClick={() => removeExercise(ex.id)}
                      style={{ ...styles.iconBtn, color: theme.muted }}
                      title="Удалить упражнение"
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ ...styles.setHeaderRow, color: theme.muted }}>
                    <span style={{ width: 34 }}>Сет</span>
                    <span style={{ flex: 1, textAlign: 'center' }}>Вес (кг)</span>
                    <span style={{ flex: 1, textAlign: 'center' }}>Повторы</span>
                    <span style={{ width: 68, textAlign: 'right' }}>Готово</span>
                  </div>

                  {ex.sets.map((s, idx) => {
                    const workingIndex = ex.sets
                      .slice(0, idx + 1)
                      .filter((item) => !item.isWarmup).length;
                    return (
                      <div
                        key={s.id}
                        style={{
                          ...styles.setRow,
                          opacity: s.done ? 0.65 : 1,
                          backgroundColor: s.done
                            ? 'rgba(34, 197, 94, 0.12)'
                            : s.isWarmup
                            ? 'rgba(251, 191, 36, 0.08)'
                            : 'transparent',
                        }}
                      >
                        <span
                          style={{
                            width: 34,
                            fontWeight: 800,
                            fontSize: 13,
                            color: s.isWarmup ? theme.gold : theme.muted,
                          }}
                        >
                          {s.isWarmup ? 'W' : `#${workingIndex}`}
                        </span>

                        <input
                          type="number"
                          inputMode="decimal"
                          value={s.weight}
                          onChange={(e) => updateSetField(ex.id, s.id, 'weight', e.target.value)}
                          style={{
                            ...styles.numInput,
                            backgroundColor: theme.inputBg,
                            borderColor: theme.cardBorder,
                            color: theme.text,
                          }}
                        />

                        <input
                          type="number"
                          inputMode="numeric"
                          value={s.reps}
                          onChange={(e) => updateSetField(ex.id, s.id, 'reps', e.target.value)}
                          style={{
                            ...styles.numInput,
                            backgroundColor: theme.inputBg,
                            borderColor: theme.cardBorder,
                            color: theme.text,
                          }}
                        />

                        <div style={{ display: 'flex', gap: 6, width: 68, justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => toggleSetDone(ex.id, s.id)}
                            style={{
                              ...styles.checkBtn,
                              backgroundColor: s.done ? '#22c55e' : theme.inputBg,
                              borderColor: s.done ? '#22c55e' : theme.cardBorder,
                              color: s.done ? '#fff' : theme.muted,
                            }}
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => removeSet(ex.id, s.id)}
                            style={{ ...styles.delSetBtn, color: theme.muted }}
                          >
                            −
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div style={styles.cardFooter}>
                    <button
                      onClick={() => addWorkingSet(ex.id)}
                      style={{
                        ...styles.smallActionBtn,
                        backgroundColor: 'rgba(255,255,255,0.06)',
                        color: theme.text,
                      }}
                    >
                      + Подход
                    </button>
                    <button
                      onClick={() => addWarmupSet(ex.id)}
                      style={{
                        ...styles.smallActionBtn,
                        backgroundColor: 'rgba(251, 191, 36, 0.14)',
                        color: theme.gold,
                      }}
                    >
                      🔥 + Разминка (1)
                    </button>
                  </div>
                </div>
              );
            })}

            {programs.length > 0 && (
            <button
              onClick={() => setShowAddEx(true)}
              style={{
                ...styles.primaryBtn,
                backgroundColor: theme.accentSecondary,
                color: '#08121e',
              }}
            >
              + Добавить упражнение
            </button>
            )}

            {activeDay.exercises.length > 0 && (
              <button
                onClick={finishWorkout}
                style={{
                  ...styles.primaryBtn,
                  backgroundColor: theme.accent,
                  color: '#fff',
                  marginTop: 10,
                }}
              >
                {isNY ? '🎄 Завершить тренировку' : 'Завершить тренировку'}
              </button>
            )}
          </>
        )}

        {tab === 'records' && (
          <div>
            <h2 style={styles.sectionTitle}>🏆 Рекорды</h2>
            {Object.keys(prs).length === 0 ? (
              <p style={{ color: theme.muted, fontSize: 14 }}>Пока нет рекордов.</p>
            ) : (
              Object.entries(prs).map(([name, data]) => (
                <div
                  key={name}
                  style={{
                    ...styles.card,
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{name}</div>
                    <div style={{ fontSize: 12, color: theme.muted }}>
                      Подход: {data.maxVolume} кг
                      {data.updatedAt ? ` · ${data.updatedAt}` : ''}
                    </div>
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 18, color: theme.gold }}>
                    {data.maxWeight} кг
                  </div>
                </div>
              ))
            )}

            <h2 style={{ ...styles.sectionTitle, marginTop: 24 }}>📅 История</h2>
            {history.length === 0 ? (
              <p style={{ color: theme.muted, fontSize: 14 }}>Пока пусто.</p>
            ) : (
              history.map((h) => (
                <div
                  key={h.id}
                  style={{
                    ...styles.card,
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700 }}>{h.dayName}</span>
                    <span style={{ fontSize: 12, color: theme.muted }}>{h.date}</span>
                  </div>
                  <div style={{ fontSize: 13, color: theme.accentSecondary, marginTop: 4 }}>
                    Подходов: {h.setsCount} · Объём: {h.tonnage} кг
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'stats' && (
          <div>
            <h2 style={styles.sectionTitle}>📊 Статистика</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              {[{ title: 'Эта неделя', data: weekStats }, { title: 'Этот месяц', data: monthStats }].map((item) => (
                <div key={item.title} style={{ ...styles.card, backgroundColor: theme.card, borderColor: theme.cardBorder, margin: 0 }}>
                  <div style={{ fontSize: 12, color: theme.muted, fontWeight: 700 }}>{item.title}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: theme.accentSecondary, marginTop: 5 }}>{item.data.workouts}</div>
                  <div style={{ fontSize: 11, color: theme.muted }}>тренировок</div>
                  <div style={{ fontSize: 13, marginTop: 8 }}>Подходы: <b>{item.data.sets}</b></div>
                  <div style={{ fontSize: 13, marginTop: 3 }}>Объём: <b>{Math.round(item.data.tonnage).toLocaleString('ru-RU')} кг</b></div>
                </div>
              ))}
            </div>

            <div style={{ ...styles.card, backgroundColor: theme.card, borderColor: theme.cardBorder }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} style={styles.timerBtn}>‹</button>
                <div style={{ fontWeight: 800, textTransform: 'capitalize' }}>{formatMonthTitle(calendarMonth)}</div>
                <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} style={styles.timerBtn}>›</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 5, textAlign: 'center' }}>
                {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
                  <div key={day} style={{ fontSize: 11, color: theme.muted, fontWeight: 700, paddingBottom: 4 }}>{day}</div>
                ))}
                {calendarCells.map((day, index) => {
                  if (!day) return <div key={`empty-${index}`} />;
                  const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
                  const key = getLocalDateKey(date);
                  const hasWorkout = Boolean(historyByDate[key]?.length);
                  const selected = key === selectedCalendarDate;
                  const isToday = key === getLocalDateKey(today);
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedCalendarDate(key)}
                      style={{
                        minHeight: 40,
                        borderRadius: 10,
                        border: selected ? `2px solid ${theme.accentSecondary}` : `1px solid ${theme.cardBorder}`,
                        background: selected ? 'rgba(56,189,248,0.18)' : (hasWorkout ? 'rgba(34,197,94,0.13)' : 'transparent'),
                        color: theme.text,
                        fontWeight: selected || isToday ? 900 : 600,
                        position: 'relative',
                      }}
                    >
                      {day}
                      {hasWorkout && <span style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 5, height: 5, borderRadius: 9, background: '#22c55e' }} />}
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: 11, color: theme.muted, marginTop: 10 }}>🟢 — была тренировка. Нажми на дату, чтобы посмотреть занятие.</div>
            </div>

            <div style={{ ...styles.card, backgroundColor: theme.card, borderColor: theme.cardBorder }}>
              <div style={{ fontWeight: 800, marginBottom: 10 }}>Тренировки за {selectedCalendarDate.split('-').reverse().join('.')}</div>
              {selectedDaySessions.length === 0 ? (
                <div style={{ fontSize: 13, color: theme.muted }}>На эту дату записей нет.</div>
              ) : selectedDaySessions.map((session) => (
                <div key={session.id} style={{ padding: '9px 0', borderTop: `1px solid ${theme.cardBorder}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <b>{session.dayName}</b>
                    <span style={{ fontSize: 11, color: theme.muted }}>{session.date}</span>
                  </div>
                  <div style={{ color: theme.accentSecondary, fontSize: 12, marginTop: 4 }}>Подходов: {session.setsCount} · Объём: {Math.round(session.tonnage || 0).toLocaleString('ru-RU')} кг</div>
                  {(session.exercises || []).map((exercise) => (
                    <div key={exercise.name} style={{ fontSize: 12, color: theme.muted, marginTop: 6 }}>
                      <b style={{ color: theme.text }}>{exercise.name}:</b> {exercise.sets.map((set) => `${set.weight > 0 ? `${set.weight} кг × ` : ''}${set.reps}`).join(' · ')}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div style={{ ...styles.card, backgroundColor: theme.card, borderColor: theme.cardBorder }}>
              <div style={{ fontWeight: 800, marginBottom: 10 }}>Прогресс упражнений</div>
              {exerciseNames.length === 0 ? (
                <div style={{ fontSize: 13, color: theme.muted }}>График появится после завершения тренировки с сохранёнными подходами. Старые записи останутся в истории.</div>
              ) : (
                <>
                  <select
                    value={activeExerciseName}
                    onChange={(event) => setSelectedExercise(event.target.value)}
                    style={{ width: '100%', padding: 11, borderRadius: 10, background: theme.inputBg, color: theme.text, border: `1px solid ${theme.cardBorder}`, marginBottom: 12 }}
                  >
                    {exerciseNames.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                  {exerciseProgress.length < 2 ? (
                    <div style={{ fontSize: 13, color: theme.muted }}>Для графика нужно минимум две сохранённые тренировки с этим упражнением.</div>
                  ) : (
                    <>
                      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" role="img" aria-label={`График прогресса: ${activeExerciseName}`}>
                        {[0, 1, 2, 3].map((line) => {
                          const y = chartPadding + (line * (chartHeight - chartPadding * 2)) / 3;
                          return <line key={line} x1={chartPadding} y1={y} x2={chartWidth - chartPadding} y2={y} stroke={theme.cardBorder} strokeWidth="1" />;
                        })}
                        <polyline points={chartPoints} fill="none" stroke={theme.accentSecondary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        {exerciseProgress.map((point, index) => {
                          const coords = chartPoints.split(' ')[index].split(',').map(Number);
                          return <g key={`${point.label}-${index}`}><circle cx={coords[0]} cy={coords[1]} r="4" fill={theme.gold} /><text x={coords[0]} y={Math.max(12, coords[1] - 9)} textAnchor="middle" fontSize="10" fill={theme.text}>{point.value}</text></g>;
                        })}
                      </svg>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: theme.muted, fontSize: 10 }}>
                        <span>{exerciseProgress[0].label}</span><span>{exerciseProgress[exerciseProgress.length - 1].label}</span>
                      </div>
                      <div style={{ fontSize: 11, color: theme.muted, marginTop: 8 }}>Показан лучший рабочий вес за тренировку; для упражнений без дополнительного веса — максимум повторений.</div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div>
            <h2 style={styles.sectionTitle}>⚙️ Бэкап и расписание</h2>
            <div
              style={{
                ...styles.card,
                backgroundColor: theme.card,
                borderColor: theme.cardBorder,
              }}
            >
              <div style={styles.backupGrid}>
                <button
                  onClick={exportBackup}
                  style={{
                    ...styles.backupBtn,
                    backgroundColor: theme.accentSecondary,
                    color: '#08121e',
                  }}
                >
                  📥 Скачать JSON
                </button>

                <label
                  style={{
                    ...styles.backupBtn,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    color: theme.text,
                    cursor: 'pointer',
                  }}
                >
                  📤 Восстановить
                  <input type="file" accept=".json" onChange={importBackup} style={{ display: 'none' }} />
                </label>

              </div>
            </div>

            <div
              style={{
                ...styles.card,
                backgroundColor: theme.card,
                borderColor: theme.cardBorder,
                fontSize: 13,
                color: theme.muted,
              }}
            >
              <strong style={{ color: theme.text }}>Samsung One UI:</strong>
              <p style={{ marginBottom: 0 }}>
                В меню недавних приложений нажми на иконку <b>GymBro</b> и выбери{' '}
                <b>«Открыть в режиме всплывающего окна»</b>, чтобы таймер оставался поверх других экранов.
              </p>
            </div>
          </div>
        )}
      </main>

      {showAddEx && (
        <div style={styles.modalOverlay} onClick={() => setShowAddEx(false)}>
          <div
            style={{
              ...styles.modalBox,
              backgroundColor: isNY ? '#0d1e30' : '#18181b',
              borderColor: theme.cardBorder,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>Упражнение</span>
              <button
                onClick={() => setShowAddEx(false)}
                style={{ ...styles.iconBtn, color: theme.muted }}
              >
                ✕
              </button>
            </div>

            <input
              autoFocus
              type="text"
              placeholder="Поиск: жим, тяга, присед..."
              value={exQuery}
              onChange={(e) => setExQuery(e.target.value)}
              style={{
                ...styles.searchInput,
                backgroundColor: theme.inputBg,
                borderColor: theme.accentSecondary,
                color: theme.text,
              }}
            />

            {exQuery.trim().length > 0 &&
              !allCatalog.some(
                (item) => item.name.toLowerCase() === exQuery.trim().toLowerCase()
              ) && (
                <button
                  onClick={() => handleSelectExercise(exQuery)}
                  style={{
                    ...styles.createCustomBtn,
                    backgroundColor: theme.accent,
                    color: '#fff',
                  }}
                >
                  + Создать «{exQuery.trim()}»
                </button>
              )}

            <div style={styles.catalogList}>
              {filteredCatalog.map((item, i) => (
                <button
                  key={`${item.name}-${i}`}
                  onClick={() => handleSelectExercise(item.name)}
                  style={{
                    ...styles.catalogItem,
                    borderBottomColor: theme.cardBorder,
                    color: theme.text,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                    <div style={{ fontSize: 11, color: theme.muted }}>{item.group}</div>
                  </div>
                  <span style={{ color: theme.accentSecondary, fontWeight: 800 }}>+</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav
        style={{
          ...styles.bottomNav,
          backgroundColor: isNY ? '#0b1828' : '#121215',
          borderTopColor: theme.cardBorder,
        }}
      >
        <button
          onClick={() => setTab('workout')}
          style={{
            ...styles.navBtn,
            color: tab === 'workout' ? theme.accent : theme.muted,
          }}
        >
          🏋️ Тренировка
        </button>
        <button
          onClick={() => setTab('records')}
          style={{
            ...styles.navBtn,
            color: tab === 'records' ? theme.gold : theme.muted,
          }}
        >
          🏆 Рекорды
        </button>
        <button
          onClick={() => setTab('stats')}
          style={{
            ...styles.navBtn,
            color: tab === 'stats' ? theme.accentSecondary : theme.muted,
          }}
        >
          📊 Статистика
        </button>
        <button
          onClick={() => setTab('settings')}
          style={{
            ...styles.navBtn,
            color: tab === 'settings' ? theme.accentSecondary : theme.muted,
          }}
        >
          ⚙️ Бэкап
        </button>
      </nav>
    </div>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    paddingBottom: 'calc(78px + env(safe-area-inset-bottom))',
    position: 'relative',
    overflowX: 'hidden',
  },
  snowContainer: {
    position: 'fixed',
    inset: 0,
    pointerEvents: 'none',
    zIndex: 1,
    overflow: 'hidden',
  },
  toast: {
    position: 'fixed',
    top: 'calc(14px + env(safe-area-inset-top))',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 100,
    padding: '10px 16px',
    borderRadius: 12,
    border: '1px solid',
    fontWeight: 700,
    fontSize: 13,
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
    width: 'max-content',
    maxWidth: '90vw',
    textAlign: 'center',
  },
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 'calc(14px + env(safe-area-inset-top)) 16px 12px',
    borderBottom: '1px solid',
    backdropFilter: 'blur(10px)',
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
  },
  nyToggle: {
    border: '1px solid',
    borderRadius: 20,
    padding: '5px 11px',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
  },
  timerBanner: {
    position: 'sticky',
    top: 'calc(62px + env(safe-area-inset-top))',
    zIndex: 19,
    margin: '8px 12px 0',
    padding: '10px 14px',
    borderRadius: 14,
    border: '1px solid',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
  },
  timerBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    padding: '7px 10px',
    fontWeight: 700,
    fontSize: 12,
    cursor: 'pointer',
  },
  main: {
    position: 'relative',
    zIndex: 5,
    padding: '12px 14px',
    maxWidth: 540,
    margin: '0 auto',
  },
  dayTabs: {
    display: 'flex',
    gap: 8,
    overflowX: 'auto',
    paddingBottom: 6,
    marginBottom: 10,
  },
  dayChip: {
    padding: '8px 14px',
    borderRadius: 12,
    border: '1px solid',
    fontWeight: 700,
    fontSize: 13,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  progressCard: {
    borderRadius: 14,
    border: '1px solid',
    padding: '10px 12px',
    marginBottom: 10,
  },
  progressTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 7,
  },
  progressTrack: {
    width: '100%',
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    transition: 'width 0.25s ease',
  },
  restRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 12,
    marginBottom: 12,
    gap: 8,
  },
  secChip: {
    border: 'none',
    borderRadius: 8,
    padding: '4px 8px',
    fontSize: 12,
    cursor: 'pointer',
  },
  card: {
    borderRadius: 16,
    border: '1px solid',
    padding: 14,
    marginBottom: 12,
  },
  exHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    fontSize: 16,
    cursor: 'pointer',
    padding: '2px 6px',
  },
  setHeaderRow: {
    display: 'flex',
    alignItems: 'center',
    fontSize: 11,
    fontWeight: 600,
    marginBottom: 6,
    padding: '0 4px',
  },
  setRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '5px 4px',
    borderRadius: 10,
    marginBottom: 6,
  },
  numInput: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    textAlign: 'center',
    padding: '8px 4px',
    borderRadius: 10,
    border: '1px solid',
    fontSize: 16,
    fontWeight: 800,
  },
  checkBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: '1px solid',
    fontWeight: 900,
    fontSize: 16,
    cursor: 'pointer',
  },
  delSetBtn: {
    width: 24,
    height: 36,
    background: 'none',
    border: 'none',
    fontSize: 18,
    cursor: 'pointer',
  },
  cardFooter: {
    display: 'flex',
    gap: 8,
    marginTop: 8,
  },
  smallActionBtn: {
    flex: 1,
    border: 'none',
    borderRadius: 10,
    padding: '8px 10px',
    fontWeight: 700,
    fontSize: 12,
    cursor: 'pointer',
  },
  primaryBtn: {
    width: '100%',
    border: 'none',
    borderRadius: 14,
    padding: '14px',
    fontWeight: 800,
    fontSize: 15,
    cursor: 'pointer',
  },
  backupGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 10,
  },
  backupBtn: {
    border: 'none',
    borderRadius: 12,
    padding: '12px 10px',
    fontWeight: 800,
    fontSize: 13,
    textAlign: 'center',
    boxSizing: 'border-box',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 800,
    margin: '6px 0 12px',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: 50,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  modalBox: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '82vh',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTop: '1px solid',
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
  },
  searchInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px',
    borderRadius: 12,
    border: '1px solid',
    fontSize: 15,
    marginBottom: 10,
  },
  createCustomBtn: {
    width: '100%',
    border: 'none',
    borderRadius: 10,
    padding: '11px',
    fontWeight: 700,
    fontSize: 13,
    marginBottom: 10,
    cursor: 'pointer',
  },
  catalogList: {
    overflowY: 'auto',
    flex: 1,
  },
  catalogItem: {
    width: '100%',
    background: 'none',
    border: 'none',
    borderBottom: '1px solid',
    padding: '12px 4px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left',
    cursor: 'pointer',
  },
  bottomNav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    display: 'flex',
    borderTop: '1px solid',
    padding: '8px 0 calc(12px + env(safe-area-inset-bottom))',
  },
  navBtn: {
    flex: 1,
    background: 'none',
    border: 'none',
    fontWeight: 800,
    fontSize: 13,
    cursor: 'pointer',
  },
};
