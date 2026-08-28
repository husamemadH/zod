import { expect, test } from "vitest";
import * as z from "zod/v4";

test("locales - ar - counted nouns agree with the numeral", () => {
  z.config(z.locales.ar());

  const unit = (min: number) => z.string().min(min).safeParse("").error!.issues[0].message;

  expect(unit(1)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 1 حرف");
  expect(unit(3)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 3 أحرف");
  expect(unit(10)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 10 أحرف");
  expect(unit(11)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 11 حرفًا");
  expect(unit(99)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 99 حرفًا");
  expect(unit(100)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 100 حرف");
  expect(unit(103)).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على >= 103 أحرف");

  const arr = z.array(z.string()).min(3).safeParse([]);
  expect(arr.error!.issues[0].message).toBe("أصغر من اللازم: يفترض لـمصفوفة أن تحتوي على >= 3 عناصر");
});

test("locales - ar", () => {
  z.config(z.locales.ar());

  const invalidType = z.number().safeParse("a");
  expect(invalidType.error!.issues[0].code).toBe("invalid_type");
  expect(invalidType.error!.issues[0].message).toBe("مدخلات غير مقبولة: يفترض إدخال رقم، ولكن تم إدخال نص");

  const tooBig = z.number().max(10).safeParse(15);
  expect(tooBig.error!.issues[0].code).toBe("too_big");
  expect(tooBig.error!.issues[0].message).toBe("أكبر من اللازم: يفترض لـرقم أن يكون <= 10");

  const exact = z.string().length(5).safeParse("aa");
  expect(exact.error!.issues[0].message).toBe("أصغر من اللازم: يفترض لـنص أن يحتوي على 5 أحرف بالضبط");

  const base64 = z.base64().safeParse("!!");
  expect(base64.error!.issues[0].message).toBe("نص بترميز base64 غير مقبول");

  const schema = z.object({ a: z.string() }).strict();
  expect(schema.safeParse({ a: "a", b: 1 }).error!.issues[0].message).toBe('مفتاح غير معروف: "b"');
  expect(schema.safeParse({ a: "a", b: 1, c: 2 }).error!.issues[0].message).toBe('مفتاحان غير معروفان: "b"، "c"');
  expect(schema.safeParse({ a: "a", b: 1, c: 2, d: 3 }).error!.issues[0].message).toBe(
    'مفاتيح غير معروفة: "b"، "c"، "d"'
  );
});
