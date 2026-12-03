# Lector JSON mínimo (sin paquetes externos) para los fixtures de tests/fixtures.
# Devuelve Dict{String,Any}, Vector{Any}, String, Float64/Int64, Bool o nothing.
module MiniJSON
export parsejson, readjson

const _ESC = Dict('n'=>'\n', 't'=>'\t', 'r'=>'\r', 'b'=>'\b', 'f'=>'\f')
mutable struct _P; s::String; i::Int; end
_peek(p) = p.i <= ncodeunits(p.s) ? p.s[p.i] : '\0'
function _ws(p)
    while p.i <= ncodeunits(p.s) && p.s[p.i] in (' ', '\t', '\n', '\r'); p.i += 1; end
end
function _val(p)
    _ws(p); c = _peek(p)
    c == '{' && return _obj(p)
    c == '[' && return _arr(p)
    c == '"' && return _str(p)
    if startswith(SubString(p.s, p.i), "true");  p.i += 4; return true;  end
    if startswith(SubString(p.s, p.i), "false"); p.i += 5; return false; end
    if startswith(SubString(p.s, p.i), "null");  p.i += 4; return nothing; end
    j = p.i
    while p.i <= ncodeunits(p.s) && (p.s[p.i] in "+-0123456789.eE"); p.i += 1; end
    t = p.s[j:p.i-1]
    return occursin(r"[.eE]", t) ? parse(Float64, t) : parse(Int64, t)
end
function _obj(p)
    d = Dict{String,Any}(); p.i += 1; _ws(p)
    _peek(p) == '}' && (p.i += 1; return d)
    while true
        _ws(p); k = _str(p); _ws(p); p.i += 1   # ':'
        d[k] = _val(p); _ws(p)
        c = _peek(p); p.i += 1
        c == '}' && return d
    end
end
function _arr(p)
    a = Any[]; p.i += 1; _ws(p)
    _peek(p) == ']' && (p.i += 1; return a)
    while true
        push!(a, _val(p)); _ws(p)
        c = _peek(p); p.i += 1
        c == ']' && return a
    end
end
function _str(p)
    p.i += 1; io = IOBuffer()
    while true
        c = p.s[p.i]
        if c == '"'; p.i += 1; return String(take!(io)); end
        if c == '\\'
            e = p.s[p.i+1]
            if e == 'u'
                cp = parse(UInt16, p.s[p.i+2:p.i+5]; base = 16); p.i += 6
                if 0xd800 <= cp <= 0xdbff   # par sustituto
                    lo = parse(UInt16, p.s[p.i+2:p.i+5]; base = 16); p.i += 6
                    print(io, Char(0x10000 + ((UInt32(cp) - 0xd800) << 10) + (lo - 0xdc00)))
                else
                    print(io, Char(cp))
                end
                continue
            end
            print(io, get(_ESC, e, e))   # \" \\ \/ y \n \t …
            p.i += 2; continue
        end
        print(io, c); p.i = nextind(p.s, p.i)
    end
end
parsejson(s::AbstractString) = _val(_P(String(s), 1))
readjson(path::AbstractString) = parsejson(read(path, String))
end
