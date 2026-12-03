# Gemelo Julia (esqueleto)

`HorasProporcionales.jl` reusa el núcleo astronómico **verificado** de shaot-zmaniot (`ShaotZmaniot.jl`, `hebcal.jl`, `minijson.jl`, copiados del commit 56da376) y agrega:

- `roman_bounds` (salida/puesta visibles), `edo_bounds` (Kansei 7°21′40″ o Jōkyō ±36 min), `geng_bounds` (hun/dan),
- `canonical_hours` (convención de la app), `prayer_times` (MWL, ISNA, Egipcio, Umm al-Qura; Asr shafiʿī/hanafī; ajuste por ángulo),
- `unequal_unit` (hora desigual genérica),
- `roman_date` y `to_roman` (fecha romana: Kalendae, Nonae, Idus, pridie, ante diem, día bisexto).

Sin paquetes externos (solo `Dates` y `Test`). Tests, desde la raíz del repo:

```bash
node tests/gen-ref-web-horas.mjs      # regenera la referencia de la versión web
julia julia/test/runtests.jl
```

Resultado (Julia 1.13.4, Linux, 30-11-2026): **3996/3996**; peor diferencia contra Aladhan 71,4 s; contra la versión web 0,001 s; fecha romana idéntica en los 731 días de 2027 y 2028.
Falta (no trivial): horas actuales por instante (`cycleAt`), hijri.
