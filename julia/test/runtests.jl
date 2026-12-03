# Tests del gemelo Julia (stdlib Test, sin paquetes). Uso desde la raíz del repo:
#   julia julia/test/runtests.jl
# 1) Contra Aladhan (tests/fixtures/ref-praytimes.json): 102 casos, tolerancia 120 s (redondeo al minuto incluido).
# 2) Contra la versión web (tests/fixtures/ref-web-horas.json, `node tests/gen-ref-web-horas.mjs`): tolerancia 1 s.
# 3) Fecha romana: 731 días (2027 y 2028) idénticos a la versión web.
using Test, Dates
isdefined(Main, :HorasProporcionales) || include(joinpath(@__DIR__, "..", "HorasProporcionales.jl"))
using .HorasProporcionales
const HP = HorasProporcionales
const J = HP.MiniJSON
const FIX = joinpath(@__DIR__, "..", "..", "tests", "fixtures")

ms_utc(ms) = ms === nothing ? nothing : DateTime(1970, 1, 1) + Millisecond(ms)
secs(a, b) = abs((a - b).value) / 1000
const WORST = Dict("aladhan" => 0.0, "web" => 0.0)
function near(got, exp, tol, kind)
    (got === nothing || exp === nothing) && return got === exp
    d = secs(got, exp); WORST[kind] = max(WORST[kind], d); d <= tol
end
civ(s) = (p = parse.(Int, split(s, "-")); HP.CivilDate(p[1], p[2], p[3]))

@testset "HorasProporcionales.jl" begin
    REF = J.readjson(joinpath(FIX, "ref-web-horas.json"))
    web = REF["cases"]
    ALA_OFF = REF["aladhanOffsets"]

    @testset "Oración vs Aladhan" begin
        for c in J.readjson(joinpath(FIX, "ref-praytimes.json"))["cases"]
            d = civ(c["date"])
            off = ALA_OFF[c["tz"] * "|" * c["date"]]
            r = HP.prayer_times(d, c["lat"], c["lon"], off; method = c["method"], asr = c["asr"], ramadan = get(c, "ramadan", false) === true)
            for (k, f) in (("fajr", :fajr), ("sunrise", :sunrise), ("dhuhr", :dhuhr), ("asrTime", :asr), ("maghrib", :maghrib), ("isha", :isha))
                hh, mm = parse.(Int, split(c[k], ":"))
                exp = DateTime(d.year, d.month, d.day, hh, mm) - Minute(off)
                @test near(getfield(r, f), exp, 120.0, "aladhan")
            end
        end
    end

    @testset "Gemelo vs web (JS)" begin
        for c in web
            d = civ(c["date"]); φ, λ, off = c["lat"], c["lon"], c["offsetMin"]
            rb = HP.roman_bounds(d, φ, λ, off)
            @test near(rb.start, ms_utc(c["roman"]["start"]), 1.0, "web")
            @test near(rb.stop, ms_utc(c["roman"]["end"]), 1.0, "web")
            for (mode, key) in ((:kansei, "kansei"), (:jokyo, "jokyo"))
                eb = HP.edo_bounds(d, φ, λ, off; mode = mode)
                @test near(eb.ake, ms_utc(c[key]["ake"]), 1.0, "web")
                @test near(eb.kure, ms_utc(c[key]["kure"]), 1.0, "web")
            end
            gb = HP.geng_bounds(d, φ, λ, off)
            @test near(gb.hun, ms_utc(c["geng"]["hun"]), 1.0, "web")
            @test near(gb.dan, ms_utc(c["geng"]["dan"]), 1.0, "web")
            ch = HP.canonical_hours(d, φ, λ, off)
            for (k, v) in c["canonical"]; @test near(ch[k], ms_utc(v), 1.0, "web"); end
            for (key, vals) in c["prayers"]
                method, asr = split(key, "_")
                r = HP.prayer_times(d, φ, λ, off; method = String(method), asr = String(asr))
                for (k, v) in vals; @test near(getfield(r, Symbol(k)), ms_utc(v), 1.0, "web"); end
            end
        end
    end

    @testset "Fecha romana vs web (731 días)" begin
        for r in REF["romanDates"]
            got = HP.roman_date(Int(r["y"]), Int(r["m"]), Int(r["d"]))
            @test got.short == r["short"]
            @test got.long == r["long"]
        end
        @test HP.roman_date(2028, 2, 23).short == "a.d. VII Kal. Mart."
        @test HP.roman_date(2027, 3, 15).long == "Idibus Martiis"
    end
end
println("Peor diferencia: Aladhan ", WORST["aladhan"], " s · web ", WORST["web"], " s")
