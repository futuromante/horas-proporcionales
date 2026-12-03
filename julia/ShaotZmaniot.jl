#!/usr/bin/env julia
# ==============================================================================
# ShaotZmaniot.jl — Gemelo de estudio en Julia del núcleo de cálculo astronómico
# y de zmanim (horas proporcionales) del proyecto Shaot Zmaniot.
#
# Traducción fiel, función por función, de:
#   - js/core/astro.js (algoritmo solar NOAA / Meeus "Astronomical Algorithms")
#   - dayZmanim y proportionalTime de js/core/zmanim.js
#   - el calendario hebreo de js/core/hebcal.js (archivo hebcal.jl, incluido abajo)
#
# Mismos nombres en snake_case, mismas fórmulas y constantes, mismo orden.
# Comentarios pedagógicos en castellano: idea física, fórmula en notación
# matemática, y aprovechando lo que hace a Julia bueno para esto:
#   • Letras griegas como nombres (δ declinación, ε oblicuidad, ω ángulo horario,
#     φ latitud, λ longitud, α ascensión recta, Ω nodo lunar)
#   • Operadores vectorizados con punto (aunque aquí son escalares, la sintaxis
#     está lista para broadcasting)
#   • `sind`/`cosd`/`tand`/`asind`/`acosd`/`atand` en grados (sin conversiones)
#   • Tipos `Date`/`DateTime` de la stdlib `Dates`
#   • Sin paquetes externos (solo stdlib)
#
# Convenciones (igual que en JS):
#   - Longitud: ESTE POSITIVO (como NOAA y Meeus). Oeste es negativo.
#   - Latitud: norte positivo, sur negativo.
#   - Fechas de entrada: año, mes, día en calendario civil local del lugar.
#   - offsetMin: offset de zona horaria en minutos (UTC+ = positivo).
#   - Ángulos en GRADOS salvo que se indique radianes.
#   - Día Juliano (JD): días desde 1 enero 4713 a.C. 12:00 UT.
#   - Todas las funciones son puras (sin efectos secundarios, deterministas).
#
# Referencias halájicas (ver zmanim.js original):
#   - GRA: día halájico = salida visible (sunrise) → puesta visible (sunset)
#     (Baal HaTania usa 1,583° bajo el horizonte; está en js/ui/clock.js, no aquí)
#   - Magen Avraham (MGA): día halájico = alot hashachar (16.1° o 72 min) →
#     tzet hakojavim (8.5° o 72 min = Rabenu Tam)
#   - Hora proporcional (sha'ah zmanit) = (fin_día - inicio_día) / 12
# ==============================================================================

module ShaotZmaniot

using Dates

# ==============================================================================
# CONSTANTES DE CENIT (ángulo cenital = 90° + depresión)
# Depresión = grados por debajo del horizonte geométrico.
# - Geométrico:           90.0°   (centro del sol en el horizonte matemático)
# - Oficial (sunrise/sunset civil): 90.833° (depresión 0.833° = 34' refracción + 16' semidiámetro)
# - Alot HaShachar 16.1°: 106.1°  (opinión común para alba halájica)
# - Tzet HaKojavim 8.5°:  98.5°   (3 estrellas medianas, opinión común)
# - 19.8°:                109.8°  (opinión para alot MGA según algunos)
# - 11.5°:                101.5°  (Misheyakir - "reconocer a un amigo", Tfilín)
# - 7.083°:               97.083° (7° 5' = tzet según Baal HaTania / algunos)
# ==============================================================================
const ZENITH_GEOMETRIC = 90.0
const ZENITH_OFFICIAL  = 90.833
const ZENITH_16_1      = 106.1
const ZENITH_8_5       = 98.5
const ZENITH_19_8      = 109.8
const ZENITH_11_5      = 101.5
const ZENITH_7_083     = 97.083

# Estructura para pasar la fecha civil de forma consistente
struct CivilDate
    year::Int
    month::Int
    day::Int
end

# ==============================================================================
# FUNCIONES AUXILIARES BÁSICAS
# ==============================================================================

"""
Normaliza un ángulo al rango [0, 360) grados.

Fórmula: a mod 360, ajustando si es negativo.
```math
a_{norm} = a \\bmod 360, \\quad a_{norm} \\in [0, 360)
```
"""
function normalize_angle(angle::Real)::Float64
    a = angle % 360.0
    if a < 0
        a += 360.0
    end
    return a
end

# ==============================================================================
# DÍA JULIANO Y SIGLO JULIANO (Meeus cap. 7, 21)
# ==============================================================================

"""
Convierte una fecha civil (año, mes, día, hora, minuto, segundo, milisegundo)
a Día Juliano.

Fórmula de Meeus cap. 7 (p. 60-61), válida para fechas gregorianas
(después de 1582-10-15).

```math
\\begin{aligned}
\\text{si } m \\le 2: &\\quad y' = y - 1, \\; m' = m + 12 \\\\\\\\
A &= \\lfloor y'/100 \\rfloor \\\\\\\\
B &= 2 - A + \\lfloor A/4 \\rfloor \\quad \\text{(corrección gregoriana)} \\\\\\\\
JD &= \\lfloor 365.25(y' + 4716) \\rfloor + \\lfloor 30.6001(m' + 1) \\rfloor + d + B - 1524.5 \\\\\\\\
&+ \\frac{h + m/60 + s/3600 + ms/3\\!\\!\\!\\,600\\!\\!\\!\\,000}{24}
\\end{aligned}
```

# Argumentos
- `dt::CivilDate`: fecha civil local (año, mes, día)
- `hour, minute, second, millisecond`: componentes de hora (opcionales, por defecto 0)

# Retorna
- `Float64`: Día Juliano (puede ser fraccionario)
"""
function julian_day(dt::CivilDate;
                    hour::Int=0, minute::Int=0, second::Int=0, millisecond::Int=0)::Float64
    y = dt.year
    m = dt.month
    d = dt.day

    # Ajuste para meses de enero y febrero (Meeus trata el año como empezando en marzo)
    if m <= 2
        y -= 1
        m += 12
    end

    A = floor(Int, y / 100)
    B = 2 - A + floor(Int, A / 4)  # Corrección gregoriana

    # Fórmula completa (Meeus 7.1)
    jd = floor(365.25 * (y + 4716)) + floor(30.6001 * (m + 1)) + d + B - 1524.5

    # Añadir fracción del día (hora UTC)
    day_fraction = (hour + minute / 60.0 + second / 3600.0 + millisecond / 3_600_000.0) / 24.0
    return jd + day_fraction
end

"""
Calcula el siglo juliano T a partir del Día Juliano.

```math
T = \\frac{JD - 2451545.0}{36525}
```

2451545.0 = JD de J2000.0 (1 de enero 2000, 12:00 UT).
Meeus cap. 21 (p. 163), NOAA Solar Calculator.

# Argumentos
- `jd::Real`: Día Juliano

# Retorna
- `Float64`: Siglos julianos desde J2000.0
"""
function julian_century(jd::Real)::Float64
    return (jd - 2451545.0) / 36525.0
end

# ==============================================================================
# PARÁMETROS ORBITALES DEL SOL (Meeus cap. 25)
# ==============================================================================

"""
Longitud media geométrica del Sol (L₀), en grados.

```math
L_0 = 280.46646 + 36000.76983 \\, T + 0.0003032 \\, T^2
```

Se reduce al rango [0, 360).
Meeus cap. 25 (p. 163), ecuación 25.2.

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Longitud media en grados [0, 360)
"""
function geom_mean_long_sun(T::Real)::Float64
    L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
    return normalize_angle(L0)
end

"""
Anomalía media del Sol (M), en grados.

```math
M = 357.52911 + 35999.05029 \\, T - 0.0001537 \\, T^2
```

Se reduce al rango [0, 360).
Meeus cap. 25, ecuación 25.3.

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Anomalía media en grados [0, 360)
"""
function geom_mean_anomaly_sun(T::Real)::Float64
    M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T
    return normalize_angle(M)
end

"""
Excentricidad de la órbita terrestre (e).

```math
e = 0.016708634 - 0.000042037 \\, T - 0.0000001267 \\, T^2
```

Meeus cap. 25, ecuación 25.4.

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Excentricidad (adimensional)
"""
function eccentricity_earth_orbit(T::Real)::Float64
    return 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T
end

"""
Ecuación del centro del Sol (C), en grados.

Diferencia entre la anomalía verdadera y la media debido a la excentricidad.
Desarrollo en serie (Meeus cap. 25, ecuación 25.5):

```math
\\begin{aligned}
C =& \\; (1.914602 - 0.004817\\,T - 0.000014\\,T^2) \\sin M \\\\
  &+ (0.019993 - 0.000101\\,T) \\sin 2M \\\\
  &+ 0.000289 \\sin 3M
\\end{aligned}
```

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0
- `M::Real`: Anomalía media en grados

# Retorna
- `Float64`: Ecuación del centro en grados
"""
function sun_eq_of_center(T::Real, M::Real)::Float64
    # Usamos sind/cosd: M está en grados
    C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sind(M) +
        (0.019993 - 0.000101 * T) * sind(2 * M) +
        0.000289 * sind(3 * M)
    return C
end

"""
Longitud verdadera del Sol (λ_true), en grados.

```math
\\lambda_{\\text{true}} = L_0 + C
```

(longitud media + ecuación del centro).
Meeus cap. 25. Se reduce a [0, 360).

# Argumentos
- `L0::Real`: Longitud media en grados
- `C::Real`: Ecuación del centro en grados

# Retorna
- `Float64`: Longitud verdadera en grados [0, 360)
"""
function sun_true_long(L0::Real, C::Real)::Float64
    return normalize_angle(L0 + C)
end

"""
Longitud aparente del Sol (λ_app), en grados.

Corrección por nutación y aberración.
Meeus cap. 25, p. 164-165.

```math
\\lambda_{\\text{app}} = \\lambda_{\\text{true}} - 0.00569 - 0.00478 \\sin \\Omega
```

donde Ω = 125.04 - 1934.136 T (longitud media del nodo ascendente de la Luna).

# Argumentos
- `λ_true::Real`: Longitud verdadera en grados
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Longitud aparente en grados [0, 360)
"""
function sun_apparent_long(λ_true::Real, T::Real)::Float64
    Ω = 125.04 - 1934.136 * T
    λ = λ_true - 0.00569 - 0.00478 * sind(Ω)
    return normalize_angle(λ)
end

# ==============================================================================
# OBLICUIDAD DE LA ECLÍPTICA (Meeus cap. 22)
# ==============================================================================

"""
Oblicuidad media de la eclíptica (ε₀), en grados.

Fórmula de Laskar 1986 (Meeus cap. 22, ecuación 22.2):

```math
\\varepsilon_0 = 23.43929111 - \\frac{46.8150\\,T + 0.00059\\,T^2 - 0.001813\\,T^3}{3600}
```

(T en siglos, resultado en grados; coeficientes en segundos de arco).

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Oblicuidad media en grados
"""
function mean_obliquity_of_ecliptic(T::Real)::Float64
    ε₀ = 23.43929111 - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600.0
    return ε₀
end

"""
Oblicuidad corregida (ε), en grados.

Incluye la nutación en oblicuidad (Δε).
Meeus cap. 22, p. 147.

```math
\\varepsilon = \\varepsilon_0 + \\Delta\\varepsilon, \\quad
\\Delta\\varepsilon = 0.00256 \\cos \\Omega
```

(Ω en grados, aproximación).

# Argumentos
- `ε₀::Real`: Oblicuidad media en grados
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Oblicuidad corregida en grados
"""
function obliquity_correction(ε₀::Real, T::Real)::Float64
    Ω = 125.04 - 1934.136 * T
    Δε = 0.00256 * cosd(Ω)
    return ε₀ + Δε
end

# ==============================================================================
# DECLINACIÓN SOLAR Y ECUACIÓN DEL TIEMPO
# ==============================================================================

"""
Declinación solar (δ), en grados.

```math
\\sin \\delta = \\sin \\varepsilon \\cdot \\sin \\lambda_{\\text{app}}
```

donde ε = oblicuidad corregida, λ_app = longitud aparente del Sol.
Meeus cap. 25, p. 165.

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Declinación solar en grados [-90, 90]
"""
function solar_declination(T::Real)::Float64
    ε₀ = mean_obliquity_of_ecliptic(T)
    ε = obliquity_correction(ε₀, T)
    L0 = geom_mean_long_sun(T)
    M  = geom_mean_anomaly_sun(T)
    C  = sun_eq_of_center(T, M)
    λ_true = sun_true_long(L0, C)
    λ_app  = sun_apparent_long(λ_true, T)

    sinδ = sind(ε) * sind(λ_app)
    δ = asind(sinδ)  # asind devuelve grados directamente
    return δ
end

"""
Ecuación del tiempo (EqT), en MINUTOS.

Diferencia entre el tiempo solar aparente y el tiempo solar medio.
Meeus cap. 28, p. 192-193. NOAA Solar Calculator usa formulación equivalente.

```math
\\text{EqT} = 4 \\, (L_0 - 0.0057183 - \\alpha + \\Delta\\psi \\cos \\varepsilon)
```

donde α = ascensión recta del Sol, Δψ = nutación en longitud.
Formulación simplificada de NOAA (equivalente numéricamente):

```math
\\text{EqT} = (L_0 - \\alpha) \\times 4 \\quad \\text{(en minutos)}
```

donde α es la ascensión recta en grados.

# Argumentos
- `T::Real`: Siglos julianos desde J2000.0

# Retorna
- `Float64`: Ecuación del tiempo en minutos (positivo = reloj solar adelantado)
"""
function equation_of_time(T::Real)::Float64
    ε₀ = mean_obliquity_of_ecliptic(T)
    ε  = obliquity_correction(ε₀, T)
    L0 = geom_mean_long_sun(T)
    M  = geom_mean_anomaly_sun(T)
    C  = sun_eq_of_center(T, M)
    λ_true = sun_true_long(L0, C)
    λ_app  = sun_apparent_long(λ_true, T)

    # Ascensión recta del Sol (α) en grados
    # tan α = cos ε · tan λ_app
    tanα = cosd(ε) * tand(λ_app)
    α = atand(tanα)

    # Ajustar cuadrante de α para que coincida con λ_app (Meeus p. 165)
    L_app_quad = floor(λ_app / 90) * 90
    α_quad     = floor(α / 90) * 90
    α += (L_app_quad - α_quad)

    # Ecuación del tiempo en minutos de tiempo
    # 1 grado = 4 minutos de tiempo
    eqt = (L0 - 0.0057183 - α) * 4.0

    # Asegurar rango razonable (aprox. ±20 min)
    if eqt > 20
        eqt -= 1440
    elseif eqt < -20
        eqt += 1440
    end

    return eqt
end

# ==============================================================================
# ÁNGULO HORARIO (Meeus cap. 13)
# ==============================================================================

"""
Ángulo horario (ω) del Sol para un cenit dado, en grados.

Fórmula fundamental de la astronomía esférica (Meeus cap. 13, p. 92):

```math
\\cos \\omega = \\frac{\\cos z - \\sin \\varphi \\sin \\delta}
                      {\\cos \\varphi \\cos \\delta}
```

donde:
- φ = latitud
- δ = declinación solar
- z = ángulo cenital (90° = horizonte geométrico)

Si |cos ω| > 1, el Sol nunca alcanza ese cenit en esa latitud/fecha
(caso polar: sol de medianoche o noche polar). Devolvemos `NaN`.

# Argumentos
- `φ::Real`: Latitud en grados (norte +)
- `δ::Real`: Declinación solar en grados
- `z::Real`: Ángulo cenital en grados (ej. 90.833 para salida/puesta oficial)

# Retorna
- `Float64`: Ángulo horario en grados [0, 180], o `NaN` si no hay solución
"""
function hour_angle(φ::Real, δ::Real, z::Real)::Float64
    cosω = (cosd(z) - sind(φ) * sind(δ)) / (cosd(φ) * cosd(δ))

    if cosω < -1.0 || cosω > 1.0
        return NaN  # Caso polar: el sol no alcanza ese cenit
    end

    ω = acosd(cosω)  # [0, 180]
    return ω
end

# ==============================================================================
# CONVERSIÓN JULIAN DAY → DateTime (UTC)
# ==============================================================================

"""
Convierte un Día Juliano a `DateTime` (UTC).
Meeus cap. 7, inverso de `julian_day`.
Algoritmo de Meeus p. 63 (para JD ≥ 2299161, i.e. gregoriano).

# Argumentos
- `jd::Real`: Día Juliano

# Retorna
- `DateTime`: Fecha UTC (zona horaria UTC)
"""
function jd_to_datetime(jd::Real)::DateTime
    # JD 2440587.5 = 1970-01-01T00:00 UTC. Se redondea al milisegundo, como Date en JS;
    # así no aparecen «segundo 60» ni «milisegundo 1000» al descomponer la fracción.
    return DateTime(1970, 1, 1) + Millisecond(round(Int64, (jd - 2440587.5) * 86_400_000))
end

# ==============================================================================
# CÁLCULO DE EVENTOS SOLARES (SALIDA/PUESTA/ALOT/TZET)
# ==============================================================================

"""
Calcula el instante UTC (`DateTime`) en que el centro del Sol pasa por un
cenit dado (salida/puesta/alot/tzet) para una fecha civil local dada.

Algoritmo iterativo basado en NOAA / Meeus (Astronomical Algorithms cap. 25).
Fórmula directa en UTC (longitud ESTE positiva):

```math
UT_{\\text{event}} = 720 \\mp 4\\omega - \\text{EqT} - 4\\lambda + \\text{offsetMin}
```

donde:
- ω = ángulo horario en grados
- EqT = ecuación del tiempo en minutos
- λ = longitud en grados (ESTE +)
- signo superior para salida, inferior para puesta
- offsetMin = offset de zona horaria en minutos (UTC+ = positivo)

Como usamos `jdUTMidnight` = medianoche local en UT (que está a -offsetMin
minutos de la medianoche UT), los minutos desde `jdUTMidnight` son:
```math
UT_{\\text{event}} = 720 \\mp 4\\omega - \\text{EqT} - 4\\lambda + \\text{offsetMin}
```

Convención de fecha: la fecha civil {year, month, day} + offsetMin define el
día local (medianoche a medianoche en esa zona horaria). La función devuelve
el evento (salida o puesta) que ocurre en ese día civil.

# Argumentos
- `dt::CivilDate`: fecha civil local {year, month, day}
- `φ::Real`: Latitud en grados (norte +)
- `λ::Real`: Longitud en grados (ESTE +, oeste -)
- `z::Real`: Ángulo cenital en grados (ej. 90.833 para salida/puesta oficial)
- `rising::Bool`: true = salida (antes del mediodía), false = puesta (después)
- `offsetMin::Real`: Offset de la zona horaria local en minutos (UTC+ = positivo)

# Retorna
- `DateTime | Nothing`: Instante UTC como `DateTime`, o `nothing` si no ocurre (polar)
"""
function sun_time_utc(dt::CivilDate, φ::Real, λ::Real, z::Real,
                      rising::Bool, offsetMin::Real)::Union{DateTime, Nothing}
    # JD de la medianoche local (00:00 hora civil) del día dado
    jd_local_midnight = julian_day(dt, hour=0, minute=0, second=0)
    # Convertir a UT: medianoche local = UT - offsetMin/1440 días
    jd_ut_midnight = jd_local_midnight - offsetMin / 1440.0

    # Aproximación inicial: mediodía UT ~ 0.5 días después de medianoche UT
    T = julian_century(jd_ut_midnight + 0.5)

    # Iteración (2 veces como NOAA/KosherJava)
    for iter in 1:2
        δ = solar_declination(T)
        eqt = equation_of_time(T)  # minutos
        ω = hour_angle(φ, δ, z)

        if isnan(ω)
            return nothing  # Caso polar
        end

        # Minutos desde jd_ut_midnight (medianoche local en UT)
        # rising: 720 - 4*ω - eqt - 4*λ + offsetMin
        # setting: 720 + 4*ω - eqt - 4*λ + offsetMin
        ω_min = ω * 4.0
        ut_event_min = 720.0 - (rising ? ω_min : -ω_min) - eqt - 4.0 * λ + offsetMin

        # JD del evento en UT
        jd_event = jd_ut_midnight + ut_event_min / 1440.0

        # Recalcular T para la siguiente iteración
        T = julian_century(jd_event)
    end

    # Cálculo final con T refinado
    δ = solar_declination(T)
    eqt = equation_of_time(T)
    ω = hour_angle(φ, δ, z)

    if isnan(ω)
        return nothing
    end

    ω_min = ω * 4.0
    ut_event_min = 720.0 - (rising ? ω_min : -ω_min) - eqt - 4.0 * λ + offsetMin
    jd_event = jd_ut_midnight + ut_event_min / 1440.0

    return jd_to_datetime(jd_event)
end

"""
Calcula el mediodía solar (tránsito superior) en UTC para una fecha civil local.

Fórmula directa en UTC (longitud ESTE positiva):
```math
UT_{\\text{noon}} = 720 - \\text{EqT} - 4\\lambda + \\text{offsetMin}
```

# Argumentos
- `dt::CivilDate`: fecha civil local {year, month, day}
- `λ::Real`: Longitud en grados (ESTE +)
- `offsetMin::Real`: Offset de zona horaria en minutos

# Retorna
- `DateTime`: Instante UTC del mediodía solar
"""
function solar_noon_utc(dt::CivilDate, λ::Real, offsetMin::Real)::DateTime
    jd_local_midnight = julian_day(dt, hour=0, minute=0, second=0)
    jd_ut_midnight = jd_local_midnight - offsetMin / 1440.0

    # Aproximación inicial
    T = julian_century(jd_ut_midnight + 0.5)

    # Iterar para refinar EqT
    for i in 1:2
        eqt = equation_of_time(T)
        ut_noon_min = 720.0 - eqt - 4.0 * λ + offsetMin
        jd_noon = jd_ut_midnight + ut_noon_min / 1440.0
        T = julian_century(jd_noon)
    end

    eqt = equation_of_time(T)
    ut_noon_min = 720.0 - eqt - 4.0 * λ + offsetMin
    jd_noon = jd_ut_midnight + ut_noon_min / 1440.0

    return jd_to_datetime(jd_noon)
end

# ==============================================================================
# CÁLCULO DE ZMANIM PARA UN DÍA (dayZmanim)
# ==============================================================================

"""
Opciones para `day_zmanim`.
- `use16_1ForMGA::Bool`: Si true, MGA usa 16.1°→16.1° en vez de 72min→72min
"""
struct ZmanimOptions
    use16_1ForMGA::Bool
end
ZmanimOptions(; use16_1ForMGA=false) = ZmanimOptions(use16_1ForMGA)

"""
Estructura de retorno de `day_zmanim` con todos los zmanim.
Campos que pueden ser `nothing` en casos polares.
"""
struct DayZmanim
    # Eventos base
    alot16_1::Union{DateTime, Nothing}
    alot72::Union{DateTime, Nothing}
    misheyakir11_5::Union{DateTime, Nothing}
    sunrise::Union{DateTime, Nothing}
    sunset::Union{DateTime, Nothing}
    chatzot::Union{DateTime, Nothing}
    tzet8_5::Union{DateTime, Nothing}
    tzet72::Union{DateTime, Nothing}

    # GRA (Baal HaTania) — día = sunrise → sunset
    sofZmanShmaGRA::Union{DateTime, Nothing}
    sofZmanTfilaGRA::Union{DateTime, Nothing}
    minchaGedolaGRA::Union{DateTime, Nothing}
    minchaKetanaGRA::Union{DateTime, Nothing}
    plagHaMinchaGRA::Union{DateTime, Nothing}

    # MGA — día = alot72 → tzet72 (por defecto) O alot16_1 → tzet16_1 (opción)
    sofZmanShmaMGA::Union{DateTime, Nothing}
    sofZmanTfilaMGA::Union{DateTime, Nothing}
    minchaGedolaMGA::Union{DateTime, Nothing}
    minchaKetanaMGA::Union{DateTime, Nothing}
    plagHaMinchaMGA::Union{DateTime, Nothing}

    # Horas proporcionales (milisegundos)
    shaahZmanitGRA::Union{Int64, Nothing}
    shaahZmanitMGA::Union{Int64, Nothing}

    # Metadatos para debugging
    _graDayStart::Union{DateTime, Nothing}
    _graDayEnd::Union{DateTime, Nothing}
    _mgaDayStart::Union{DateTime, Nothing}
    _mgaDayEnd::Union{DateTime, Nothing}
end

"""
Función auxiliar: suma horas proporcionales al inicio del día.
"""
function _add_prop_hours(dayStart::Union{DateTime, Nothing},
                         shaahMs::Union{Int64, Nothing},
                         hours::Real)::Union{DateTime, Nothing}
    if dayStart === nothing || shaahMs === nothing
        return nothing
    end
    return dayStart + Millisecond(round(Int, hours * shaahMs))
end

"""
Calcula todos los zmanim para un día civil dado.

# Argumentos
- `dt::CivilDate`: fecha civil local {year, month, day}
- `φ::Real`: Latitud (norte +)
- `λ::Real`: Longitud (ESTE +, oeste -)
- `offsetMin::Real`: Offset de zona horaria en minutos (UTC+ = positivo)
- `opts::ZmanimOptions`: Opciones de cálculo (por defecto: use16_1ForMGA=false)

# Retorna
- `DayZmanim`: Objeto con todos los zmanim
"""
function day_zmanim(dt::CivilDate, φ::Real, λ::Real, offsetMin::Real,
                    opts::ZmanimOptions=ZmanimOptions())::DayZmanim

    # --- Eventos astronómicos base ---
    sunrise = sun_time_utc(dt, φ, λ, ZENITH_OFFICIAL, true, offsetMin)
    sunset  = sun_time_utc(dt, φ, λ, ZENITH_OFFICIAL, false, offsetMin)
    chatzot = solar_noon_utc(dt, λ, offsetMin)
    alot16_1 = sun_time_utc(dt, φ, λ, ZENITH_16_1, true, offsetMin)
    misheyakir11_5 = sun_time_utc(dt, φ, λ, ZENITH_11_5, true, offsetMin)
    tzet8_5 = sun_time_utc(dt, φ, λ, ZENITH_8_5, false, offsetMin)

    # Para alot72 y tzet72 (72 minutos fijos), necesitamos sunrise/sunset primero
    alot72 = sunrise !== nothing ? sunrise - Minute(72) : nothing
    tzet72 = sunset !== nothing ? sunset + Minute(72) : nothing

    # --- Definición de "día halájico" según cada escuela ---
    # GRA / Baal HaTania: día = sunrise → sunset
    graDayStart = sunrise
    graDayEnd   = sunset

    # MGA: día = alot72 → tzet72 (por defecto) O alot16_1 → tzet16_1 (opción)
    if opts.use16_1ForMGA
        mgaDayStart = alot16_1
        mgaDayEnd   = sun_time_utc(dt, φ, λ, ZENITH_16_1, false, offsetMin)
    else
        mgaDayStart = alot72
        mgaDayEnd   = tzet72
    end

    # --- Cálculo de horas proporcionales (sha'ah zmanit) ---
    # sha'ah zmanit = (fin_día - inicio_día) / 12  (en milisegundos)
    shaahZmanitGRA = (graDayStart !== nothing && graDayEnd !== nothing) ?
        floor(Int, Dates.value(graDayEnd - graDayStart) / 12) : nothing

    shaahZmanitMGA = (mgaDayStart !== nothing && mgaDayEnd !== nothing) ?
        floor(Int, Dates.value(mgaDayEnd - mgaDayStart) / 12) : nothing

    # --- Zmanim GRA (día = sunrise → sunset) ---
    sofZmanShmaGRA    = _add_prop_hours(graDayStart, shaahZmanitGRA, 3)
    sofZmanTfilaGRA   = _add_prop_hours(graDayStart, shaahZmanitGRA, 4)
    minchaGedolaGRA   = _add_prop_hours(graDayStart, shaahZmanitGRA, 6.5)
    minchaKetanaGRA   = _add_prop_hours(graDayStart, shaahZmanitGRA, 9.5)
    plagHaMinchaGRA   = _add_prop_hours(graDayStart, shaahZmanitGRA, 10.75)

    # --- Zmanim MGA (día = alot72 → tzet72 o alot16_1 → tzet16_1) ---
    sofZmanShmaMGA    = _add_prop_hours(mgaDayStart, shaahZmanitMGA, 3)
    sofZmanTfilaMGA   = _add_prop_hours(mgaDayStart, shaahZmanitMGA, 4)
    minchaGedolaMGA   = _add_prop_hours(mgaDayStart, shaahZmanitMGA, 6.5)
    minchaKetanaMGA   = _add_prop_hours(mgaDayStart, shaahZmanitMGA, 9.5)
    plagHaMinchaMGA   = _add_prop_hours(mgaDayStart, shaahZmanitMGA, 10.75)

    return DayZmanim(
        alot16_1, alot72, misheyakir11_5, sunrise, sunset, chatzot, tzet8_5, tzet72,
        sofZmanShmaGRA, sofZmanTfilaGRA, minchaGedolaGRA, minchaKetanaGRA, plagHaMinchaGRA,
        sofZmanShmaMGA, sofZmanTfilaMGA, minchaGedolaMGA, minchaKetanaMGA, plagHaMinchaMGA,
        shaahZmanitGRA, shaahZmanitMGA,
        graDayStart, graDayEnd, mgaDayStart, mgaDayEnd
    )
end

# ==============================================================================
# HORA PROPORCIONAL ACTUAL (proportionalTime)
# ==============================================================================

"""
Resultado de `proportional_time`.
"""
struct ProportionalTimeResult
    isDay::Bool           # true si es de día, false si es de noche
    hour::Int             # hora proporcional 1..12
    minute::Int           # minuto proporcional 0..59
    fraction::Float64     # fracción del día/noche transcurrida (0..1)
    shaahMs::Int64        # duración de una hora proporcional en milisegundos
end

"""
Calcula la hora proporcional actual.

La hora proporcional (sha'ah zmanit) divide el período diurno (o nocturno)
en 12 partes iguales. La hora 1 empieza al inicio del período; el final
de la hora 6 es el mediodía (o medianoche); el final de la hora 12 es
el fin del período.

# Argumentos
- `now::DateTime`: Momento actual (UTC)
- `dayStart::DateTime`: Inicio del día halájico (UTC)
- `dayEnd::DateTime`: Fin del día halájico (UTC)
- `nextDayStart::DateTime`: Inicio del siguiente día halájico (UTC, para la noche)

# Retorna
- `ProportionalTimeResult`
"""
function proportional_time(now::DateTime, dayStart::DateTime, dayEnd::DateTime,
                           nextDayStart::DateTime)::ProportionalTimeResult
    nowMs = Dates.value(now)  # milisegundos desde la época de Dates (solo importan las diferencias)
    dayStartMs = Dates.value(dayStart)
    dayEndMs = Dates.value(dayEnd)
    nextDayStartMs = Dates.value(nextDayStart)

    isDay, periodStartMs, periodEndMs = if nowMs >= dayStartMs && nowMs < dayEndMs
        (true, dayStartMs, dayEndMs)
    else
        (false, dayEndMs, nextDayStartMs)
    end

    shaahMs = (periodEndMs - periodStartMs) ÷ 12

    # Fracción del período transcurrida (0..1)
    elapsed = nowMs - periodStartMs
    total = periodEndMs - periodStartMs
    fraction = max(0.0, min(1.0, elapsed / total))

    # Hora proporcional (1..12)
    # Convención: hora 1 empieza en periodStart; fin de hora 6 = mediodía; fin de hora 12 = periodEnd.
    # En bordes exactos (minuto 0), la hora indicada es la que ACABA de terminar.
    # Usamos ceil: hour = ceil(fraction * 12), con casos especiales fraction=0 -> 1, fraction=1 -> 12.
    hourFloat = fraction * 12
    hour = ceil(Int, hourFloat)
    if hour == 0
        hour = 1  # fraction = 0 (inicio del período)
    elseif hour > 12
        hour = 12  # fraction = 1 (fin del período)
    end

    # Minuto dentro de la hora actual (0..59)
    # La hora actual empezó en (hour-1)/12 y termina en hour/12
    hourStartFraction = (hour - 1) / 12
    minuteFloat = (fraction - hourStartFraction) * 12 * 60  # 0..60
    # Redondear a 10 decimales para evitar errores de punto flotante en bordes exactos
    minuteRounded = round(minuteFloat * 1e10) / 1e10
    minute = floor(Int, minuteRounded)
    if minute == 60
        minute = 0  # En el borde exacto, minuto = 0
    end

    return ProportionalTimeResult(isDay, hour, minute, fraction, shaahMs)
end

# ==============================================================================
# ENCENDIDO DE VELAS Y HAVDALÁ
# ==============================================================================

"""
Encendido de velas de Shabat: minutos antes del sunset.
Por defecto 18 min (comunidad ashkenazí estándar).
Jerusalén: 40 min (configurable).
"""
function candle_lighting(sunset::Union{DateTime, Nothing}, minutesBefore::Int=18)::Union{DateTime, Nothing}
    if sunset === nothing
        return nothing
    end
    return sunset - Minute(minutesBefore)
end

"""
Havdalá: salida de Shabat.
Por defecto: tzet 8.5° (3 estrellas medianas).
Opcional: tzet 72 min (Rabenu Tam).
"""
function havdalah(tzet::Union{DateTime, Nothing})::Union{DateTime, Nothing}
    if tzet === nothing
        return nothing
    end
    return tzet  # Havdalá = tzet (sin minutos extra)
end

# ==============================================================================
# BLOQUE DE PRUEBA: COMPARACIÓN CON ref-hebcal.json (21/06/2026)
# ==============================================================================

include("hebcal.jl")
include("minijson.jl")

"""
Verificación rápida: corre `julia/test/runtests.jl` (tests contra hebcal.com y
contra la versión web). Antes comparaba con valores copiados a mano, en hora
local contra UTC, y fallaba con KeyError; ahora lee los mismos fixtures que los
tests de JavaScript.
"""
function run_verification()
    Base.include(Main, joinpath(@__DIR__, "test", "runtests.jl"))
end

end  # module ShaotZmaniot

# ==============================================================================
# PUNTO DE ENTRADA: si se ejecuta el archivo directamente, corre la verificación
# ==============================================================================
if abspath(PROGRAM_FILE) == @__FILE__
    using .ShaotZmaniot
    ShaotZmaniot.run_verification()
end