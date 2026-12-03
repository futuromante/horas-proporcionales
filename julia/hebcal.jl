# ==============================================================================
# CALENDARIO HEBREO — gemelo de js/core/hebcal.js (se incluye dentro del módulo)
#
# Todo en «fecha fija» RD (rata die) de Reingold & Dershowitz, «Calendrical
# Calculations» (4.ª ed., 2018): RD 1 = lunes 1/1/1 gregoriano proléptico.
# RD mod 7 → 0 = domingo … 6 = sábado.
# Reglas: Rambam, Hiljot Kidush HaJódesh 6–8 (molad, ciclo de 19 años, dejiot).
# Meses numerados desde Nisán = 1 (Éx 12:2); en bisiesto Adar I = 12, Adar II = 13.
# ==============================================================================

const JALAKIM_PER_HOUR = 1080                 # 1 jélek = 3⅓ s (KH 6:2)
const JALAKIM_PER_DAY  = 24 * JALAKIM_PER_HOUR
const MONTH_JALAKIM    = 29 * JALAKIM_PER_DAY + 12 * JALAKIM_PER_HOUR + 793   # KH 6:3
const MOLAD_BAHARAD    = (dow = 2, hours = 5, jalakim = 204)                  # KH 6:8
const HEBREW_EPOCH     = -1373427             # RD del 1 de Tishrei del año 1
const MOLAD_TO_RD      = HEBREW_EPOCH - 1

# ───────── Gregoriano ↔ RD ─────────
gregorian_leap(y::Integer) = mod(y, 4) == 0 && !(mod(y, 400) in (100, 200, 300))

fixed_from_gregorian(y::Integer, m::Integer, d::Integer) =
    365 * (y - 1) + fld(y - 1, 4) - fld(y - 1, 100) + fld(y - 1, 400) +
    fld(367m - 362, 12) + (m <= 2 ? 0 : gregorian_leap(y) ? -1 : -2) + d
fixed_from_gregorian(c::CivilDate) = fixed_from_gregorian(c.year, c.month, c.day)

function gregorian_from_fixed(rd::Integer)::CivilDate
    d0 = rd - 1
    n400, d1 = fldmod(d0, 146097)
    n100, d2 = fldmod(d1, 36524)
    n4, d3   = fldmod(d2, 1461)
    n1 = fld(d3, 365)
    year = 400n400 + 100n100 + 4n4 + n1
    (n100 == 4 || n1 == 4) || (year += 1)
    prior = rd - fixed_from_gregorian(year, 1, 1)
    corr = rd < fixed_from_gregorian(year, 3, 1) ? 0 : gregorian_leap(year) ? 1 : 2
    month = fld(12 * (prior + corr) + 373, 367)
    return CivilDate(year, month, rd - fixed_from_gregorian(year, month, 1) + 1)
end

day_of_week(rd::Integer) = mod(rd, 7)

# ───────── Año, molad y dejiot ─────────
"Bisiestos del ciclo de 19 años: 3, 6, 8, 11, 14, 17, 19 (KH 6:11) ⇔ (7y+1) mod 19 < 7."
is_leap_year(y::Integer) = mod(7y + 1, 19) < 7
months_in_year(y::Integer) = is_leap_year(y) ? 13 : 12
"Meses lunares desde BaHaRaD hasta Tishrei del año y: ⌊(235y − 234)/19⌋."
months_elapsed(y::Integer) = fld(235y - 234, 19)

function molad_tishrei(y::Integer)
    total = (MOLAD_BAHARAD.dow - 1) * JALAKIM_PER_DAY + MOLAD_BAHARAD.hours * JALAKIM_PER_HOUR +
            MOLAD_BAHARAD.jalakim + months_elapsed(y) * MONTH_JALAKIM
    day, rest = fldmod(total, JALAKIM_PER_DAY)
    return (day = day, dow = mod(day, 7), hours = fld(rest, JALAKIM_PER_HOUR),
            jalakim = mod(rest, JALAKIM_PER_HOUR), rest = rest)
end

"Día (cómputo del molad) de Rosh Hashaná con las cuatro dejiot (KH 7:1–8)."
function rosh_hashana_day(y::Integer)
    m = molad_tishrei(y)
    day = m.day
    if m.rest >= 18 * JALAKIM_PER_HOUR                                   # molad zakén (KH 7:2)
        day += 1
    elseif !is_leap_year(y) && m.dow == 2 && m.rest >= 9 * JALAKIM_PER_HOUR + 204       # GaTaRaD (7:4)
        day += 1
    elseif is_leap_year(y - 1) && m.dow == 1 && m.rest >= 15 * JALAKIM_PER_HOUR + 589   # BeTuTaKPaT (7:5)
        day += 1
    end
    mod(day, 7) in (0, 3, 5) && (day += 1)                               # Lo ADU Rosh (7:1)
    return day
end

hebrew_new_year(y::Integer) = rosh_hashana_day(y) + MOLAD_TO_RD

"Versión compacta de Reingold & Dershowitz, solo para validar la explicada."
function hebrew_new_year_rd(y::Integer)
    elapsed(yy) = begin
        me = months_elapsed(yy); d = 29me + fld(12084 + 13753me, 25920)
        mod(3 * (d + 1), 7) < 3 ? d + 1 : d
    end
    ny0, ny1, ny2 = elapsed(y - 1), elapsed(y), elapsed(y + 1)
    corr = ny2 - ny1 == 356 ? 2 : ny1 - ny0 == 382 ? 1 : 0
    return HEBREW_EPOCH + ny1 + corr
end

year_length(y::Integer) = hebrew_new_year(y + 1) - hebrew_new_year(y)
long_heshvan(y::Integer) = mod(year_length(y), 10) == 5
short_kislev(y::Integer) = mod(year_length(y), 10) == 3

function days_in_month(y::Integer, m::Integer)
    m in (2, 4, 6, 10, 13) && return 29
    m == 12 && !is_leap_year(y) && return 29
    m == 8 && !long_heshvan(y) && return 29
    m == 9 && short_kislev(y) && return 29
    return 30
end

# ───────── Hebreo ↔ RD ─────────
function fixed_from_hebrew(y::Integer, m::Integer, d::Integer)
    rd = hebrew_new_year(y) + d - 1
    if m < 7
        for mm in 7:months_in_year(y); rd += days_in_month(y, mm); end
        for mm in 1:m-1;               rd += days_in_month(y, mm); end
    else
        for mm in 7:m-1;               rd += days_in_month(y, mm); end
    end
    return rd
end

struct HebrewDate
    year::Int
    month::Int
    day::Int
end

function hebrew_from_fixed(rd::Integer)::HebrewDate
    approx = floor(Int, (rd - HEBREW_EPOCH) / (35975351 / 98496)) + 1
    year = approx - 1
    hebrew_new_year(approx) <= rd && (year = approx)
    hebrew_new_year(year + 1) <= rd && (year += 1)
    month = rd < fixed_from_hebrew(year, 1, 1) ? 7 : 1
    while rd > fixed_from_hebrew(year, month, days_in_month(year, month))
        month = month == months_in_year(year) ? 1 : month + 1
    end
    return HebrewDate(year, month, rd - fixed_from_hebrew(year, month, 1) + 1)
end

hebrew_from_gregorian(c::CivilDate) = hebrew_from_fixed(fixed_from_gregorian(c))
gregorian_from_hebrew(y::Integer, m::Integer, d::Integer) = gregorian_from_fixed(fixed_from_hebrew(y, m, d))
gregorian_from_hebrew(h::HebrewDate) = gregorian_from_hebrew(h.year, h.month, h.day)

const MONTH_NAMES = Dict(
    :es => ["Nisán", "Iyar", "Siván", "Tamuz", "Av", "Elul", "Tishrei", "Jeshván", "Kislev", "Tevet", "Shvat", "Adar", "Adar II"],
    :en => ["Nisan", "Iyyar", "Sivan", "Tamuz", "Av", "Elul", "Tishrei", "Cheshvan", "Kislev", "Tevet", "Sh’vat", "Adar", "Adar II"],
    :he => ["נִיסָן", "אִיָּיר", "סִיוָן", "תַּמּוּז", "אָב", "אֱלוּל", "תִּשְׁרֵי", "חֶשְׁוָן", "כִּסְלֵו", "טֵבֵת", "שְׁבָט", "אֲדָר", "אֲדָר ב׳"])

"Nombre del mes; en año bisiesto el mes 12 es «Adar I»."
function month_name(m::Integer, lang::Symbol = :es, leap::Bool = false)
    m == 12 && leap && return lang == :he ? "אֲדָר א׳" : "Adar I"
    return get(MONTH_NAMES, lang, MONTH_NAMES[:es])[m]
end

"""
Guematria (sin el millar): 15 → ט״ו y 16 → ט״ז; una letra lleva geresh (׳),
varias llevan gershayim (״) antes de la última.
"""
function gematria(n::Integer)
    ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"]
    tens = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"]
    n = n % 1000
    s = ""
    h = n ÷ 100
    while h >= 4; s *= "ת"; h -= 4; end
    s *= ["", "ק", "ר", "ש"][h+1]
    r = n % 100
    s *= r == 15 ? "טו" : r == 16 ? "טז" : tens[r÷10+1] * ones[r%10+1]
    c = collect(s)
    length(c) == 1 && return s * "׳"
    return String(c[1:end-1]) * "״" * string(c[end])
end

# ───────── Festividades (clave, RD, yomTov) ─────────
struct Holiday
    key::String
    rd::Int
    yomTov::Bool
end

function holidays(hy::Integer; israel::Bool = false)::Vector{Holiday}
    out = Holiday[]
    leap = is_leap_year(hy)
    adar = leap ? 13 : 12
    add(m, d, key, yt = false) = push!(out, Holiday(key, fixed_from_hebrew(hy, m, d), yt))
    dow(m, d) = day_of_week(fixed_from_hebrew(hy, m, d))
    add(7, 1, "rosh-hashana-1", true); add(7, 2, "rosh-hashana-2", true)
    add(7, dow(7, 3) == 6 ? 4 : 3, "tzom-gedaliah")
    add(7, 10, "yom-kippur", true)
    add(7, 15, "sukkot-1", true)
    israel || add(7, 16, "sukkot-2", true)
    for d in (israel ? 16 : 17):20; add(7, d, "chol-hamoed-sukkot"); end
    add(7, 21, "hoshana-raba")
    add(7, 22, "shmini-atzeret", true)
    israel || add(7, 23, "simchat-torah", true)
    ch0 = fixed_from_hebrew(hy, 9, 25)
    for i in 0:7; push!(out, Holiday("chanukah", ch0 + i, false)); end
    add(10, 10, "asara-btevet"); add(11, 15, "tu-bishvat")
    add(adar, dow(adar, 13) == 6 ? 11 : 13, "taanit-esther")
    add(adar, 14, "purim"); add(adar, 15, "shushan-purim")
    add(1, 14, "erev-pesach"); add(1, 15, "pesach-1", true)
    israel || add(1, 16, "pesach-2", true)
    for d in (israel ? 16 : 17):20; add(1, d, "chol-hamoed-pesach"); end
    add(1, 21, "pesach-7", true)
    israel || add(1, 22, "pesach-8", true)
    sh = dow(1, 27); add(1, sh == 5 ? 26 : sh == 0 ? 28 : 27, "yom-hashoah")
    ia = dow(2, 5); iaDay = ia == 5 ? 4 : ia == 6 ? 3 : ia == 1 ? 6 : 5
    add(2, iaDay - 1, "yom-hazikaron"); add(2, iaDay, "yom-haatzmaut")
    add(2, 18, "lag-baomer"); add(3, 28, "yom-yerushalayim")
    add(3, 6, "shavuot-1", true)
    israel || add(3, 7, "shavuot-2", true)
    add(4, dow(4, 17) == 6 ? 18 : 17, "tzom-tammuz")
    add(5, dow(5, 9) == 6 ? 10 : 9, "tisha-bav")
    add(5, 15, "tu-bav")
    order = vcat([7, 8, 9, 10, 11, 12], leap ? [13] : Int[], [1, 2, 3, 4, 5, 6])
    for i in 2:length(order)
        m, prev = order[i], order[i-1]
        days_in_month(hy, prev) == 30 && add(prev, 30, "rosh-chodesh")
        add(m, 1, "rosh-chodesh")
    end
    sort!(out, by = h -> h.rd)   # estable, como Array.sort de JS
    return out
end

# ───────── Parashá semanal ─────────
const PARASHIOT_EN = ["Bereshit", "Noach", "Lech-Lecha", "Vayera", "Chayei Sara", "Toldot", "Vayetzei",
    "Vayishlach", "Vayeshev", "Miketz", "Vayigash", "Vayechi", "Shemot", "Vaera", "Bo", "Beshalach",
    "Yitro", "Mishpatim", "Terumah", "Tetzaveh", "Ki Tisa", "Vayakhel", "Pekudei", "Vayikra", "Tzav",
    "Shmini", "Tazria", "Metzora", "Achrei Mot", "Kedoshim", "Emor", "Behar", "Bechukotai", "Bamidbar",
    "Nasso", "Beha’alotcha", "Sh’lach", "Korach", "Chukat", "Balak", "Pinchas", "Matot", "Masei",
    "Devarim", "Vaetchanan", "Eikev", "Re’eh", "Shoftim", "Ki Teitzei", "Ki Tavo", "Nitzavim",
    "Vayeilech", "Ha’azinu", "Vezot Haberakhah"]
# Índices base 0, como en JS (P.Bereshit = 0)
const P = Dict(p => i - 1 for (i, p) in enumerate(PARASHIOT_EN))

function _regular_shabbatot(from::Int, to::Int, hol::Set{Int})
    out = Int[]
    rd = from + mod(6 - day_of_week(from), 7)
    while rd <= to
        rd in hol || push!(out, rd)
        rd += 7
    end
    return out
end

"""
Calendario de lecturas del ciclo que empieza en Simjat Torá del año hy, por
tramos anclados según Shulján Aruj OJ 428:4 (Tzav antes de Pésaj en año común,
Bamidbar antes de Shavuot, Devarim antes de Tishá BeAv, Nitzavim antes de Rosh
Hashaná). Devuelve Dict RD → índices (base 0) de parashá.
"""
function parasha_schedule(hy::Integer; israel::Bool = false)
    hol = Set{Int}()
    for y in (hy, hy + 1), h in holidays(y; israel = israel)
        (h.yomTov || startswith(h.key, "chol-hamoed") || h.key == "hoshana-raba") && push!(hol, h.rd)
    end
    start = fixed_from_hebrew(hy, 7, israel ? 23 : 24)
    ny = hy + 1
    pesach = fixed_from_hebrew(hy, 1, 15)
    shavuot = fixed_from_hebrew(hy, 3, 6)
    tishaBav = fixed_from_hebrew(hy, 5, 9)
    rh = hebrew_new_year(ny)
    sukkot = fixed_from_hebrew(ny, 7, 15)
    sched = Dict{Int, Vector{Int}}()
    PRE = [(P["Vayakhel"], P["Pekudei"])]
    OMER = [(P["Tazria"], P["Metzora"]), (P["Achrei Mot"], P["Kedoshim"]), (P["Behar"], P["Bechukotai"])]
    SUMMER = [(P["Matot"], P["Masei"]), (P["Chukat"], P["Balak"])]
    lastBeforeAv = tishaBav + 1
    segs = Any[]
    if is_leap_year(hy)
        push!(segs, (start, shavuot, P["Bamidbar"], vcat(PRE, OMER)))
    else
        push!(segs, (start, pesach, P["Tzav"], PRE))
        push!(segs, (pesach, shavuot, P["Bamidbar"], OMER))
    end
    push!(segs, (shavuot, lastBeforeAv, P["Devarim"], SUMMER))
    push!(segs, (lastBeforeAv, rh, P["Nitzavim"], Tuple{Int,Int}[]))
    i = P["Bereshit"]
    for (from, to, last, pairs) in segs
        days = _regular_shabbatot(from, to - 1, hol)
        n = last - i + 1
        joined = Set{Int}()
        for (a, _) in pairs
            n <= length(days) && break
            if a >= i; push!(joined, a); n -= 1; end
        end
        for rd in days
            i > P["Ha’azinu"] && break
            if i in joined
                sched[rd] = [i, i + 1]; i += 2
            else
                sched[rd] = [i]; i += 1
            end
        end
    end
    after = _regular_shabbatot(rh, sukkot - 1, hol)
    nitz = [rd for (rd, v) in sched if P["Nitzavim"] in v]
    vayeilechSeparate = day_of_week(rh) in (1, 2)
    if !vayeilechSeparate && !isempty(nitz)
        sched[first(nitz)] = [P["Nitzavim"], P["Vayeilech"]]
    end
    rest = vayeilechSeparate ? [P["Vayeilech"], P["Ha’azinu"]] : [P["Ha’azinu"]]
    for (k, rd) in enumerate(after)
        k <= length(rest) && (sched[rd] = [rest[k]])
    end
    return sched
end

"""
Parashá del Shabat de la semana de una fecha (el Shabat igual o posterior):
nombre en inglés (como hebcal, unidas con «-») o `nothing` si ese Shabat tiene
lectura de festividad.
"""
function parasha(c::CivilDate; israel::Bool = false)::Union{String, Nothing}
    rd0 = fixed_from_gregorian(c)
    sat = rd0 + mod(6 - day_of_week(rd0), 7)
    h = hebrew_from_fixed(sat)
    for hy in (h.year, h.year - 1)
        s = parasha_schedule(hy; israel = israel)
        haskey(s, sat) && return join((PARASHIOT_EN[j+1] for j in s[sat]), "-")
    end
    return nothing
end
