import type { $ZodStringFormats } from "../core/checks.js";
import type * as errors from "../core/errors.js";
import * as util from "../core/util.js";

interface ArabicUnit {
  few: string;
  many: string;
  other: string;
}

interface ArabicSizable {
  unit: ArabicUnit;
  verb: string;
}

// counted nouns agree with the numeral: plural for 3-10, accusative singular for 11-99, singular otherwise
function getArabicPlural(count: number | bigint, unit: ArabicUnit): string {
  const n = Number(typeof count === "bigint" ? (count < 0n ? -count : count) % 100n : Math.abs(count) % 100);
  if (n >= 3 && n <= 10) return unit.few;
  if (n >= 11 && n <= 99) return unit.many;
  return unit.other;
}

const error: () => errors.$ZodErrorMap = () => {
  const Sizable: Record<string, ArabicSizable> = {
    string: {
      unit: { few: "أحرف", many: "حرفًا", other: "حرف" },
      verb: "أن يحتوي على",
    },
    file: {
      unit: { few: "بايتات", many: "بايتًا", other: "بايت" },
      verb: "أن يحتوي على",
    },
    array: {
      unit: { few: "عناصر", many: "عنصرًا", other: "عنصر" },
      verb: "أن تحتوي على",
    },
    set: {
      unit: { few: "عناصر", many: "عنصرًا", other: "عنصر" },
      verb: "أن تحتوي على",
    },
    map: {
      unit: { few: "عناصر", many: "عنصرًا", other: "عنصر" },
      verb: "أن تحتوي على",
    },
  };

  function getSizing(origin: string): ArabicSizable | null {
    return Sizable[origin] ?? null;
  }

  const FormatDictionary: {
    [k in $ZodStringFormats | (string & {})]?: string;
  } = {
    regex: "مدخل",
    email: "بريد إلكتروني",
    url: "رابط",
    emoji: "إيموجي",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "تاريخ ووقت بمعيار ISO",
    date: "تاريخ بمعيار ISO",
    time: "وقت بمعيار ISO",
    duration: "مدة بمعيار ISO",
    ipv4: "عنوان IPv4",
    ipv6: "عنوان IPv6",
    mac: "عنوان MAC",
    cidrv4: "مدى عناوين بصيغة IPv4",
    cidrv6: "مدى عناوين بصيغة IPv6",
    base64: "نص بترميز base64",
    base64url: "نص بترميز base64url",
    json_string: "نص على هيئة JSON",
    e164: "رقم هاتف بمعيار E.164",
    credit_card: "رقم بطاقة ائتمان",
    jwt: "JWT",
    template_literal: "مدخل",
  };

  const TypeDictionary: {
    [k in errors.$ZodInvalidTypeExpected | (string & {})]?: string;
  } = {
    string: "نص",
    number: "رقم",
    int: "عدد صحيح",
    boolean: "قيمة منطقية",
    bigint: "عدد صحيح كبير",
    symbol: "رمز",
    undefined: "قيمة غير معرفة",
    null: "قيمة فارغة",
    date: "تاريخ",
    array: "مصفوفة",
    object: "كائن",
    tuple: "صف",
    record: "سجل",
    map: "خريطة",
    set: "مجموعة",
    file: "ملف",
    function: "دالة",
    nonoptional: "قيمة غير اختيارية",
    nan: "NaN",
  };

  function getTypeName(type: errors.$ZodInvalidTypeExpected, input?: unknown): string {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }

  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = util.parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        if (/^[A-Z]/.test(issue.expected)) {
          return `مدخلات غير مقبولة: يفترض إدخال instanceof ${issue.expected}، ولكن تم إدخال ${received}`;
        }
        return `مدخلات غير مقبولة: يفترض إدخال ${expected}، ولكن تم إدخال ${received}`;
      }
      case "invalid_value":
        if (issue.values.length === 1)
          return `مدخلات غير مقبولة: يفترض إدخال ${util.stringifyPrimitive(issue.values[0])}`;
        return `اختيار غير مقبول: يتوقع انتقاء أحد هذه الخيارات: ${util.joinValues(issue.values, "|")}`;
      case "too_big": {
        const origin = TypeDictionary[issue.origin] ?? "القيمة";
        const max = issue.maximum.toString();
        const sizing = getSizing(issue.origin);
        if (sizing) {
          const unit = getArabicPlural(issue.maximum, sizing.unit);
          if (issue.exact) return `أكبر من اللازم: يفترض لـ${origin} ${sizing.verb} ${max} ${unit} بالضبط`;
          return `أكبر من اللازم: يفترض لـ${origin} ${sizing.verb} ${issue.inclusive ? "<=" : "<"} ${max} ${unit}`;
        }
        if (issue.exact) return `أكبر من اللازم: يفترض لـ${origin} أن يساوي ${max} بالضبط`;
        return `أكبر من اللازم: يفترض لـ${origin} أن يكون ${issue.inclusive ? "<=" : "<"} ${max}`;
      }
      case "too_small": {
        const origin = TypeDictionary[issue.origin] ?? "القيمة";
        const min = issue.minimum.toString();
        const sizing = getSizing(issue.origin);
        if (sizing) {
          const unit = getArabicPlural(issue.minimum, sizing.unit);
          if (issue.exact) return `أصغر من اللازم: يفترض لـ${origin} ${sizing.verb} ${min} ${unit} بالضبط`;
          return `أصغر من اللازم: يفترض لـ${origin} ${sizing.verb} ${issue.inclusive ? ">=" : ">"} ${min} ${unit}`;
        }
        if (issue.exact) return `أصغر من اللازم: يفترض لـ${origin} أن يساوي ${min} بالضبط`;
        return `أصغر من اللازم: يفترض لـ${origin} أن يكون ${issue.inclusive ? ">=" : ">"} ${min}`;
      }
      case "invalid_format": {
        const _issue = issue as errors.$ZodStringFormatIssues;
        if (_issue.format === "starts_with") return `نص غير مقبول: يجب أن يبدأ بـ "${_issue.prefix}"`;
        if (_issue.format === "ends_with") return `نص غير مقبول: يجب أن ينتهي بـ "${_issue.suffix}"`;
        if (_issue.format === "includes") return `نص غير مقبول: يجب أن يتضمن "${_issue.includes}"`;
        if (_issue.format === "regex") return `نص غير مقبول: يجب أن يطابق النمط ${_issue.pattern}`;
        return `${FormatDictionary[_issue.format] ?? issue.format} غير مقبول`;
      }
      case "not_multiple_of":
        return `رقم غير مقبول: يجب أن يكون من مضاعفات ${issue.divisor}`;
      case "unrecognized_keys": {
        const keys = util.joinValues(issue.keys, "، ");
        if (issue.keys.length === 1) return `مفتاح غير معروف: ${keys}`;
        if (issue.keys.length === 2) return `مفتاحان غير معروفان: ${keys}`;
        return `مفاتيح غير معروفة: ${keys}`;
      }
      case "invalid_key":
        return `مفتاح غير مقبول في ${TypeDictionary[issue.origin] ?? issue.origin}`;
      case "invalid_union":
        return "مدخل غير مقبول";
      case "invalid_element":
        return `مدخل غير مقبول في ${TypeDictionary[issue.origin] ?? issue.origin}`;
      default:
        return "مدخل غير مقبول";
    }
  };
};

export default function (): { localeError: errors.$ZodErrorMap } {
  return {
    localeError: error(),
  };
}
