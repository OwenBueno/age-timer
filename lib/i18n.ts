import { Language } from './settings';

export interface StoicQuote {
  text: string;
  author: string;
}

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  onboarding: {
    subtitle: string;
    dateLabel: string;
    timeLabel: string;
    timeHint: string;
    lifespanLabel: string;
    lifespanUnit: string;
    startButton: string;
    leapYearBadge: string;
    leapDayBadge: string;
    errors: {
      missingDate: string;
      invalidDate: string;
      futureDate: string;
      tooOld: string;
    };
  };
  toolbar: {
    lived: string;
    remaining: string;
    split: string;
    zenMode: string;
    exitZen: string;
    settings: string;
    toggleTheme: string;
    switchLang: string;
  };
  clock: {
    livedHeadline: string;
    remainingHeadline: string;
    exceededHeadline: string;
    decimalLabel: string;
    lifeProgressLabel: (percent: string, expectancy: number) => string;
    calendarBadgeGregorian: string;
    calendarBadgeSolar: string;
    leapYearsBadge: (count: number) => string;
    scrollForInsights: string;
    units: {
      year: [string, string];
      month: [string, string];
      day: [string, string];
      hour: [string, string];
      minute: [string, string];
      second: [string, string];
      msLabel: string;
      csLabel: string;
    };
  };
  insights: {
    sectionTitle: string;
    sectionSubtitle: string;
    calendarCard: {
      title: string;
      leapYearsLived: string;
      bornInLeapYear: string;
      bornOnLeapDay: string;
      nextLeapDay: string;
      daysAway: (days: number) => string;
      nextBirthday: string;
      turningAge: (age: number) => string;
      birthdayToday: string;
      noLeapYearsYet: string;
      totalsTitle: string;
      totalDays: string;
      totalWeeks: string;
      totalHours: string;
      totalSeconds: string;
    };
    weeksCard: {
      title: string;
      subtitle: (lived: string, total: string, expectancy: number) => string;
      pastLegend: string;
      currentLegend: string;
      futureLegend: string;
      tooltipWeek: (year: number, week: number) => string;
      tooltipLived: string;
      tooltipCurrent: string;
      tooltipRemaining: string;
    };
    bioCard: {
      title: string;
      subtitle: string;
      heartbeats: string;
      heartbeatsNote: string;
      breaths: string;
      breathsNote: string;
      orbits: string;
      orbitsNote: string;
      sunDistance: string;
      sunDistanceNote: string;
    };
  };
  settings: {
    title: string;
    close: string;
    sections: {
      appearance: string;
      language: string;
      timer: string;
      calendar: string;
      birthData: string;
    };
    themeLabel: string;
    themes: {
      dark: string;
      light: string;
      system: string;
    };
    bgPresetLabel: string;
    bgPresets: {
      hourglass: string;
      heartbeat: string;
      rings: string;
      none: string;
    };
    intensityLabel: string;
    intensities: {
      subtle: string;
      normal: string;
      vivid: string;
    };
    timerModeLabel: string;
    precisionLabel: string;
    precisions: {
      ms: string;
      cs: string;
      s: string;
    };
    showDecimalLabel: string;
    showDecimalHint: string;
    calcModeLabel: string;
    calcModes: {
      gregorian: string;
      gregorianHint: string;
      solar: string;
      solarHint: string;
    };
    feb29Label: string;
    feb29Hint: string;
    feb29Options: {
      feb28: string;
      mar1: string;
    };
    lifespanLabel: string;
    lifespanHint: string;
    updateBirthButton: string;
    birthUpdated: string;
    resetButton: string;
    resetConfirmTitle: string;
    resetConfirmYes: string;
    resetConfirmCancel: string;
  };
  session: {
    label: string;
    watchingFor: string;
  };
  quotes: StoicQuote[];
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    appName: 'Age Timer',
    tagline: 'Every millisecond spent never returns.',
    onboarding: {
      subtitle: 'Enter your moment of birth to witness time slipping away in real time.',
      dateLabel: 'Date of Birth',
      timeLabel: 'Time of Birth (optional)',
      timeHint: 'Defaults to 00:00 if unknown',
      lifespanLabel: 'Expected Lifespan',
      lifespanUnit: 'years',
      startButton: 'Begin Countdown of Life',
      leapYearBadge: 'Born in a leap year (366 days)',
      leapDayBadge: 'Born on Leap Day — Feb 29!',
      errors: {
        missingDate: 'Please select your date of birth.',
        invalidDate: 'That date is not valid.',
        futureDate: 'Birth date cannot be in the future.',
        tooOld: 'Please select a year from 1900 onward.',
      },
    },
    toolbar: {
      lived: 'Time Lived',
      remaining: 'Remaining',
      split: 'Split',
      zenMode: 'Zen Mode (Z)',
      exitZen: 'Exit Zen (Esc)',
      settings: 'Settings (S)',
      toggleTheme: 'Toggle Theme',
      switchLang: 'Cambiar a Español',
    },
    clock: {
      livedHeadline: 'Time You Have Lived',
      remainingHeadline: 'Estimated Time Remaining',
      exceededHeadline: 'Every Extra Moment Is a Gift',
      decimalLabel: 'Exact Solar-Calendar Age',
      lifeProgressLabel: (percent, expectancy) =>
        `${percent}% of ${expectancy} years elapsed`,
      calendarBadgeGregorian: 'Gregorian Calendar',
      calendarBadgeSolar: 'Solar Year (365.2425d)',
      leapYearsBadge: (count) =>
        count === 1 ? '1 leap year lived' : `${count} leap years lived`,
      scrollForInsights: 'Mortality & Calendar Insights',
      units: {
        year: ['year', 'years'],
        month: ['month', 'months'],
        day: ['day', 'days'],
        hour: ['hour', 'hours'],
        minute: ['minute', 'minutes'],
        second: ['second', 'seconds'],
        msLabel: 'ms',
        csLabel: 'cs',
      },
    },
    insights: {
      sectionTitle: 'Perspective on Your Time',
      sectionSubtitle: 'Real Gregorian calendar arithmetic, leap years, and finite weeks.',
      calendarCard: {
        title: 'Calendar & Leap Years',
        leapYearsLived: 'Leap Years Lived (Feb 29)',
        bornInLeapYear: 'Born in a leap year',
        bornOnLeapDay: 'Feb 29 birthday',
        nextLeapDay: 'Next Feb 29',
        daysAway: (days) => (days === 0 ? 'Today!' : `in ${days.toLocaleString('en-US')} days`),
        nextBirthday: 'Next Birthday',
        turningAge: (age) => `Turning ${age}`,
        birthdayToday: 'Happy Birthday!',
        noLeapYearsYet: 'No Feb 29 experienced yet',
        totalsTitle: 'Exact Totals Lived',
        totalDays: 'Total Days',
        totalWeeks: 'Total Weeks',
        totalHours: 'Total Hours',
        totalSeconds: 'Total Seconds',
      },
      weeksCard: {
        title: 'Your Life in Weeks',
        subtitle: (lived, total, expectancy) =>
          `${lived} of ${total} weeks lived (based on ${expectancy} years). Each dot is one week.`,
        pastLegend: 'Lived',
        currentLegend: 'This week',
        futureLegend: 'Remaining',
        tooltipWeek: (year, week) => `Year ${year} · Week ${week}`,
        tooltipLived: 'Already gone',
        tooltipCurrent: 'Right now — make it count',
        tooltipRemaining: 'Still ahead',
      },
      bioCard: {
        title: 'Biological & Cosmic Scale',
        subtitle: 'Estimated rhythms elapsed since your first breath.',
        heartbeats: 'Heartbeats',
        heartbeatsNote: '~72 bpm resting average',
        breaths: 'Breaths Taken',
        breathsNote: '~16 breaths per minute',
        orbits: 'Solar Orbits',
        orbitsNote: 'Full revolutions around the Sun',
        sunDistance: 'Distance Traveled',
        sunDistanceNote: 'km orbiting the Sun',
      },
    },
    settings: {
      title: 'Settings',
      close: 'Close',
      sections: {
        appearance: 'Appearance & Atmosphere',
        language: 'Language',
        timer: 'Clock & Precision',
        calendar: 'Calendar & Mortality Rules',
        birthData: 'Birth Details & Data',
      },
      themeLabel: 'Theme',
      themes: {
        dark: 'Dark',
        light: 'Light',
        system: 'System',
      },
      bgPresetLabel: 'Background Animation',
      bgPresets: {
        hourglass: 'Hourglass Sand',
        heartbeat: 'Heartbeat Pulse',
        rings: 'Chronometer Rings',
        none: 'Minimal / Off',
      },
      intensityLabel: 'Animation Intensity',
      intensities: {
        subtle: 'Subtle',
        normal: 'Normal',
        vivid: 'Vivid',
      },
      timerModeLabel: 'Display Mode',
      precisionLabel: 'Sub-Second Precision',
      precisions: {
        ms: 'Milliseconds (.000)',
        cs: 'Centiseconds (.00)',
        s: 'Seconds Only',
      },
      showDecimalLabel: 'Show Live Decimal Age',
      showDecimalHint: 'Continuous 9-decimal readout (e.g. 26.482910341)',
      calcModeLabel: 'Calculation Method',
      calcModes: {
        gregorian: 'Exact Gregorian Calendar',
        gregorianHint: 'True 28/29/30/31-day months & leap years (recommended)',
        solar: 'Mean Solar Year (365.2425d)',
        solarHint: 'Continuous astronomical average year & month',
      },
      feb29Label: 'Feb 29 Anniversary Rule',
      feb29Hint: 'How non-leap years count birthdays for Feb 29 births',
      feb29Options: {
        feb28: 'February 28',
        mar1: 'March 1',
      },
      lifespanLabel: 'Expected Lifespan',
      lifespanHint: 'Used for Time Remaining, Life Progress Bar & Life in Weeks',
      updateBirthButton: 'Save Birth Date',
      birthUpdated: 'Birth date updated',
      resetButton: 'Reset All Data',
      resetConfirmTitle: 'Erase your saved birth date and session history?',
      resetConfirmYes: 'Yes, Reset',
      resetConfirmCancel: 'Cancel',
    },
    session: {
      label: 'Time Spent Watching',
      watchingFor: 'This session + past visits',
    },
    quotes: [
      {
        text: 'It is not that we have a short time to live, but that we waste a lot of it.',
        author: 'Seneca',
      },
      {
        text: 'You could leave life right now. Let that determine what you do and say and think.',
        author: 'Marcus Aurelius',
      },
      {
        text: 'While we are postponing, life speeds by.',
        author: 'Seneca',
      },
      {
        text: 'Memento mori — remember that you must die, so remember to truly live.',
        author: 'Stoic Maxim',
      },
      {
        text: 'Lost time is never found again.',
        author: 'Benjamin Franklin',
      },
      {
        text: 'Begin at once to live, and count each separate day as a separate life.',
        author: 'Seneca',
      },
      {
        text: 'Time is the scarcest resource and unless it is managed nothing else can be managed.',
        author: 'Peter Drucker',
      },
      {
        text: 'Seize the day, putting as little trust as possible in tomorrow.',
        author: 'Horace',
      },
    ],
  },

  es: {
    appName: 'Age Timer',
    tagline: 'Cada milisegundo que pasa jamás regresa.',
    onboarding: {
      subtitle: 'Ingresa tu momento de nacimiento para presenciar cómo fluye tu tiempo en vivo.',
      dateLabel: 'Fecha de Nacimiento',
      timeLabel: 'Hora de Nacimiento (opcional)',
      timeHint: 'Por defecto 00:00 si no la recuerdas',
      lifespanLabel: 'Esperanza de Vida',
      lifespanUnit: 'años',
      startButton: 'Iniciar el Reloj de Vida',
      leapYearBadge: 'Naciste en año bisiesto (366 días)',
      leapDayBadge: '¡Naciste el 29 de febrero — día bisiesto!',
      errors: {
        missingDate: 'Por favor selecciona tu fecha de nacimiento.',
        invalidDate: 'La fecha ingresada no es válida.',
        futureDate: 'La fecha de nacimiento no puede estar en el futuro.',
        tooOld: 'Por favor elige un año a partir de 1900.',
      },
    },
    toolbar: {
      lived: 'Tiempo Vivido',
      remaining: 'Restante',
      split: 'Dual',
      zenMode: 'Modo Zen (Z)',
      exitZen: 'Salir de Zen (Esc)',
      settings: 'Ajustes (S)',
      toggleTheme: 'Cambiar Tema',
      switchLang: 'Switch to English',
    },
    clock: {
      livedHeadline: 'Tiempo Que Has Vivido',
      remainingHeadline: 'Tiempo Estimado Restante',
      exceededHeadline: 'Cada Instante Extra Es Un Regalo',
      decimalLabel: 'Edad Exacta Decimal',
      lifeProgressLabel: (percent, expectancy) =>
        `${percent}% de ${expectancy} años transcurridos`,
      calendarBadgeGregorian: 'Calendario Gregoriano',
      calendarBadgeSolar: 'Año Solar (365.2425d)',
      leapYearsBadge: (count) =>
        count === 1 ? '1 año bisiesto vivido' : `${count} años bisiestos vividos`,
      scrollForInsights: 'Perspectiva de Vida y Calendario',
      units: {
        year: ['año', 'años'],
        month: ['mes', 'meses'],
        day: ['día', 'días'],
        hour: ['hora', 'horas'],
        minute: ['minuto', 'minutos'],
        second: ['segundo', 'segundos'],
        msLabel: 'ms',
        csLabel: 'cs',
      },
    },
    insights: {
      sectionTitle: 'Perspectiva de Tu Tiempo',
      sectionSubtitle: 'Cálculo exacto del calendario gregoriano, años bisiestos y semanas finitas.',
      calendarCard: {
        title: 'Calendario y Años Bisiestos',
        leapYearsLived: 'Años Bisiestos Vividos (29 Feb)',
        bornInLeapYear: 'Naciste en año bisiesto',
        bornOnLeapDay: 'Cumpleaños el 29 de febrero',
        nextLeapDay: 'Próximo 29 de feb',
        daysAway: (days) => (days === 0 ? '¡Hoy!' : `en ${days.toLocaleString('es-ES')} días`),
        nextBirthday: 'Próximo Cumpleaños',
        turningAge: (age) => `Cumples ${age}`,
        birthdayToday: '¡Feliz Cumpleaños!',
        noLeapYearsYet: 'Aún no has vivido un 29 de febrero',
        totalsTitle: 'Totales Exactos Vividos',
        totalDays: 'Días Totales',
        totalWeeks: 'Semanas Totales',
        totalHours: 'Horas Totales',
        totalSeconds: 'Segundos Totales',
      },
      weeksCard: {
        title: 'Tu Vida en Semanas',
        subtitle: (lived, total, expectancy) =>
          `${lived} de ${total} semanas vividas (en base a ${expectancy} años). Cada punto es una semana.`,
        pastLegend: 'Vividas',
        currentLegend: 'Esta semana',
        futureLegend: 'Restantes',
        tooltipWeek: (year, week) => `Año ${year} · Semana ${week}`,
        tooltipLived: 'Ya transcurrida',
        tooltipCurrent: 'Ahora mismo — hazla valer',
        tooltipRemaining: 'Aún por vivir',
      },
      bioCard: {
        title: 'Escala Biológica y Cósmica',
        subtitle: 'Ritmos estimados desde tu primer respiro.',
        heartbeats: 'Latidos del Corazón',
        heartbeatsNote: '~72 lpm en promedio',
        breaths: 'Respiraciones',
        breathsNote: '~16 respiraciones por minuto',
        orbits: 'Órbitas Solares',
        orbitsNote: 'Vueltas completas alrededor del Sol',
        sunDistance: 'Distancia Recorrida',
        sunDistanceNote: 'km orbitando el Sol',
      },
    },
    settings: {
      title: 'Ajustes',
      close: 'Cerrar',
      sections: {
        appearance: 'Apariencia y Atmósfera',
        language: 'Idioma',
        timer: 'Reloj y Precisión',
        calendar: 'Calendario y Mortalidad',
        birthData: 'Datos de Nacimiento',
      },
      themeLabel: 'Tema',
      themes: {
        dark: 'Oscuro',
        light: 'Claro',
        system: 'Sistema',
      },
      bgPresetLabel: 'Animación de Fondo',
      bgPresets: {
        hourglass: 'Arena de Reloj',
        heartbeat: 'Pulso Vital',
        rings: 'Anillos Cronómetro',
        none: 'Mínimo / Apagado',
      },
      intensityLabel: 'Intensidad',
      intensities: {
        subtle: 'Sutil',
        normal: 'Normal',
        vivid: 'Intenso',
      },
      timerModeLabel: 'Modo de Pantalla',
      precisionLabel: 'Precisión Sub-Segundo',
      precisions: {
        ms: 'Milisegundos (.000)',
        cs: 'Centisegundos (.00)',
        s: 'Solo Segundos',
      },
      showDecimalLabel: 'Mostrar Edad Decimal en Vivo',
      showDecimalHint: 'Lectura continua de 9 decimales (ej. 26.482910341)',
      calcModeLabel: 'Método de Cálculo',
      calcModes: {
        gregorian: 'Calendario Gregoriano Exacto',
        gregorianHint: 'Meses reales de 28/29/30/31 días y años bisiestos (recomendado)',
        solar: 'Año Solar Promedio (365.2425d)',
        solarHint: 'Promedio astronómico continuo de año y mes',
      },
      feb29Label: 'Regla del 29 de Febrero',
      feb29Hint: 'Cómo contar el aniversario en años no bisiestos si naciste el 29 de feb',
      feb29Options: {
        feb28: '28 de Febrero',
        mar1: '1 de Marzo',
      },
      lifespanLabel: 'Esperanza de Vida',
      lifespanHint: 'Usada para Tiempo Restante, Barra de Progreso y Vida en Semanas',
      updateBirthButton: 'Guardar Fecha',
      birthUpdated: 'Fecha actualizada',
      resetButton: 'Reiniciar Todos los Datos',
      resetConfirmTitle: '¿Borrar tu fecha de nacimiento y el historial de sesión?',
      resetConfirmYes: 'Sí, Reiniciar',
      resetConfirmCancel: 'Cancelar',
    },
    session: {
      label: 'Tiempo Observando el Reloj',
      watchingFor: 'Esta sesión + visitas anteriores',
    },
    quotes: [
      {
        text: 'No es que tengamos poco tiempo de vida, sino que desperdiciamos mucho.',
        author: 'Séneca',
      },
      {
        text: 'Podrías dejar la vida ahora mismo. Deja que eso guíe lo que haces, dices y piensas.',
        author: 'Marco Aurelio',
      },
      {
        text: 'Mientras posponemos las cosas, la vida pasa velozmente.',
        author: 'Séneca',
      },
      {
        text: 'Memento mori — recuerda que vas a morir, para recordar vivir de verdad.',
        author: 'Máxima Estoica',
      },
      {
        text: 'El tiempo perdido jamás se vuelve a encontrar.',
        author: 'Benjamin Franklin',
      },
      {
        text: 'Empieza a vivir de inmediato y cuenta cada día como una vida entera.',
        author: 'Séneca',
      },
      {
        text: 'Aprovecha el día, confiando lo menos posible en el mañana.',
        author: 'Horacio',
      },
      {
        text: 'Lo que das al tiempo presente es lo único que verdaderamente posees.',
        author: 'Marco Aurelio',
      },
    ],
  },
};

export function pluralizeUnit(
  value: number,
  forms: [string, string]
): string {
  return value === 1 ? forms[0] : forms[1];
}

export function formatNumber(value: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-US').format(value);
}

export function formatShortDate(date: Date, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
