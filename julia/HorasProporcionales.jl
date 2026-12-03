# HorasProporcionales.jl — gemelo Julia (esqueleto) del núcleo de «Horas proporcionales».
#
# Reusa el núcleo astronómico verificado de shaot-zmaniot (ShaotZmaniot.jl, commit 56da376:
# NOAA/Meeus, longitud ESTE positiva) y agrega los límites de cada sistema:
#   - romano: día = salida → puesta visibles (90,833°), 12 horae + 4 vigiliae
#   - japonés Edo: ake/kure-mutsu Kansei (sol a 7°21′40″) o Jōkyō (±36 min)
#   - chino: hun = puesta + 36 min, dan = salida − 36 min (centro del sol, 90°)
#   - monástico: oficios canónicos (convención de la app)
#   - islámico: horarios de oración (PrayTimes.org / Aladhan, ajuste por ángulo en altas latitudes)
# Sin paquetes externos (solo Dates). Tests: julia julia/test/runtests.jl
module HorasProporcionales

using Dates
include("ShaotZmaniot.jl")
using .ShaotZmaniot
const SZ = ShaotZmaniot
const CivilDate = SZ.CivilDate
const MiniJSON = SZ.MiniJSON

const KANSEI_ZENITH = 90 + 7 + 21 / 60 + 40 / 3600   # 97,3611°
const MIN36 = Minute(36)

addday(d::CivilDate, n::Int) = (x = Date(d.year, d.month, d.day) + Day(n); CivilDate(year(x), month(x), day(x)))
sun(d, φ, λ, z, rising, off) = SZ.sun_time_utc(d, φ, λ, z, rising, off)
plus(t, p) = t === nothing ? nothing : t + p

"Límites del día romano (salida y puesta visibles)."
roman_bounds(d::CivilDate, φ, λ, off) = (start = sun(d, φ, λ, 90.833, true, off), stop = sun(d, φ, λ, 90.833, false, off))

"Ake-mutsu y kure-mutsu (modo :kansei o :jokyo)."
function edo_bounds(d::CivilDate, φ, λ, off; mode::Symbol = :kansei)
    if mode == :kansei
        return (ake = sun(d, φ, λ, KANSEI_ZENITH, true, off), kure = sun(d, φ, λ, KANSEI_ZENITH, false, off))
    else
        return (ake = plus(sun(d, φ, λ, 90.833, true, off), -MIN36), kure = plus(sun(d, φ, λ, 90.833, false, off), MIN36))
    end
end

"Noche de vigilias chinas: hun (puesta de hoy + 36 min) y dan (salida de mañana − 36 min)."
geng_bounds(d::CivilDate, φ, λ, off) = (hun = plus(sun(d, φ, λ, 90.0, false, off), MIN36), dan = plus(sun(addday(d, 1), φ, λ, 90.0, true, off), -MIN36))

"Hora proporcional genérica: (índice 1..n, fracción dentro de la unidad)."
function unequal_unit(now::DateTime, a::DateTime, b::DateTime, n::Int = 12)
    f = clamp((now - a).value / (b - a).value, 0.0, 1.0)
    f == 1.0 && return (n, 1.0)
    i = floor(Int, f * n) + 1
    return (i, f * n - (i - 1))
end

"Oficios canónicos (misma convención que js/core/canonical.js)."
function canonical_hours(d::CivilDate, φ, λ, off)
    sr = sun(d, φ, λ, 90.833, true, off); ss = sun(d, φ, λ, 90.833, false, off)
    out = Dict{String,Union{DateTime,Nothing}}()
    if sr === nothing || ss === nothing
        for k in ("vigiliae", "laudes", "prima", "tertia", "sexta", "nona", "vesperae", "completorium"); out[k] = nothing; end
        return out
    end
    h = (ss - sr).value / 12
    ssy = sun(addday(d, -1), φ, λ, 90.833, false, off); srt = sun(addday(d, 1), φ, λ, 90.833, true, off)
    out["vigiliae"] = ssy === nothing ? nothing : ssy + Millisecond(round(Int, 8 * (sr - ssy).value / 12))
    out["laudes"] = sun(d, φ, λ, 96.0, true, off)
    out["prima"] = sr
    for (k, m) in (("tertia", 3), ("sexta", 6), ("nona", 9), ("vesperae", 11))
        out[k] = sr + Millisecond(round(Int, m * h))
    end
    out["completorium"] = srt === nothing ? nothing : ss + Millisecond(round(Int, (srt - ss).value / 12))
    return out
end

const METHODS = Dict(
    "MWL" => (fajr = 18.0, isha = 17.0, ishamin = nothing),
    "ISNA" => (fajr = 15.0, isha = 15.0, ishamin = nothing),
    "Egyptian" => (fajr = 19.5, isha = 17.5, ishamin = nothing),
    "UmmAlQura" => (fajr = 18.5, isha = nothing, ishamin = (90, 120)),
)

function decl_at(t::DateTime)
    jd = SZ.julian_day(CivilDate(year(t), month(t), day(t)); hour = hour(t), minute = minute(t), second = second(t))
    return SZ.solar_declination(SZ.julian_century(jd))
end

"Horarios de oración (mismo algoritmo que js/core/islamic.js)."
function prayer_times(d::CivilDate, φ, λ, off; method::String = "MWL", asr::String = "shafii", ramadan::Bool = false)
    M = METHODS[method]
    sunrise = sun(d, φ, λ, 90.833, true, off); sunset = sun(d, φ, λ, 90.833, false, off)
    dhuhr = SZ.solar_noon_utc(d, λ, off)
    fajr = sun(d, φ, λ, 90 + M.fajr, true, off)
    factor = asr == "hanafi" ? 2 : 1
    alt = atand(1 / (factor + tand(abs(φ - decl_at(dhuhr)))))
    asrt = sun(d, φ, λ, 90 - alt, false, off)
    isha = M.ishamin !== nothing ? plus(sunset, Minute(ramadan ? M.ishamin[2] : M.ishamin[1])) : sun(d, φ, λ, 90 + M.isha, false, off)
    srt = sun(addday(d, 1), φ, λ, 90.833, true, off); ssy = sun(addday(d, -1), φ, λ, 90.833, false, off)
    if sunrise !== nothing && ssy !== nothing
        portion = M.fajr / 60 * (sunrise - ssy).value
        if fajr === nothing || (sunrise - fajr).value > portion
            fajr = sunrise - Millisecond(round(Int, portion))
        end
    end
    if M.ishamin === nothing && sunset !== nothing && srt !== nothing
        portion = M.isha / 60 * (srt - sunset).value
        if isha === nothing || (isha - sunset).value > portion
            isha = sunset + Millisecond(round(Int, portion))
        end
    end
    return (fajr = fajr, sunrise = sunrise, dhuhr = dhuhr, asr = asrt, maghrib = sunset, isha = isha)
end

# ───────────────────────── Fecha romana (Kalendae, Nonae, Idus) ─────────────────────────
const MONTH_ABBR = ["Ian.", "Feb.", "Mart.", "Apr.", "Mai.", "Iun.", "Iul.", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."]
const MONTH_ABL = ["Ianuariis", "Februariis", "Martiis", "Aprilibus", "Maiis", "Iuniis", "Iuliis", "Augustis", "Septembribus", "Octobribus", "Novembribus", "Decembribus"]
const MONTH_ACC = ["Ianuarias", "Februarias", "Martias", "Apriles", "Maias", "Iunias", "Iulias", "Augustas", "Septembres", "Octobres", "Novembres", "Decembres"]
const ORD_ACC = ["primum", "secundum", "tertium", "quartum", "quintum", "sextum", "septimum", "octavum", "nonum", "decimum",
    "undecimum", "duodecimum", "tertium decimum", "quartum decimum", "quintum decimum", "sextum decimum",
    "septimum decimum", "duodevicesimum", "undevicesimum"]

"Número romano (1..3999)."
function to_roman(n::Int)
    1 <= n <= 3999 || throw(ArgumentError("to_roman: rango 1..3999"))
    out = IOBuffer()
    for (v, s) in zip((1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1), ("M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"))
        while n >= v; print(out, s); n -= v; end
    end
    String(take!(out))
end

"""
Fecha romana de un día del calendario civil (gregoriano proléptico, como la versión web):
`(kind, n, short, long)` con kind ∈ :kalendae, :nonae, :idus, :pridie, :ad. En febrero bisiesto
el 24 es «a.d. bis VI Kal. Mart.» y del 14 al 23 se cuenta como en año común.
"""
function roman_date(y::Int, m::Int, d::Int)
    long_month = m in (3, 5, 7, 10)
    nonae, idus = long_month ? (7, 15) : (5, 13)
    if m == 2 && isleapyear(y)
        d == 24 && return (kind = :ad, n = 6, short = "a.d. bis VI Kal. Mart.", long = "ante diem bis sextum Kalendas Martias")
        if 25 <= d <= 28
            n = 31 - d
            return (kind = :ad, n = n, short = "a.d. $(to_roman(n)) Kal. Mart.", long = "ante diem $(ORD_ACC[n]) Kalendas Martias")
        end
        d == 29 && return (kind = :pridie, n = 2, short = "prid. Kal. Mart.", long = "pridie Kalendas Martias")
    end
    d == 1 && return (kind = :kalendae, n = 1, short = "Kal. $(MONTH_ABBR[m])", long = "Kalendis $(MONTH_ABL[m])")
    d == nonae && return (kind = :nonae, n = 1, short = "Non. $(MONTH_ABBR[m])", long = "Nonis $(MONTH_ABL[m])")
    d == idus && return (kind = :idus, n = 1, short = "Id. $(MONTH_ABBR[m])", long = "Idibus $(MONTH_ABL[m])")
    if d < nonae
        nk, nm, n = :nonae, m, nonae - d + 1
    elseif d < idus
        nk, nm, n = :idus, m, idus - d + 1
    else
        dim = m == 2 ? 28 : daysinmonth(y, m)
        nk, nm, n = :kalendae, m == 12 ? 1 : m + 1, dim - d + 2
    end
    abbr = nk == :kalendae ? "Kal. $(MONTH_ABBR[nm])" : nk == :nonae ? "Non. $(MONTH_ABBR[nm])" : "Id. $(MONTH_ABBR[nm])"
    lng = nk == :kalendae ? "Kalendas $(MONTH_ACC[nm])" : nk == :nonae ? "Nonas $(MONTH_ACC[nm])" : "Idus $(MONTH_ACC[nm])"
    n == 2 && return (kind = :pridie, n = 2, short = "prid. $abbr", long = "pridie $lng")
    ord = n <= 19 ? ORD_ACC[n] : lowercase(to_roman(n))
    (kind = :ad, n = n, short = "a.d. $(to_roman(n)) $abbr", long = "ante diem $ord $lng")
end

end # module
