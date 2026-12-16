local dir = 'ext/vimp/compat/'
local sample = dofile(dir .. 'motion.lua')
local rows = io.lines(dir .. 'cases.tsv')
assert(rows():match('^name\t'))
local count, seen = 0, {}
for line in rows do
    local f = {}
    for value in (line:gsub('\r$', '') .. '\t'):gmatch('([^\t]*)\t') do
        assert(value ~= '')
        f[#f + 1] = value
    end
    local name = f[1]
    assert(#f == 12 and not seen[name], name)
    seen[name], count = true, count + 1
    local function point(i)
        return {life=tonumber(f[i]), time=tonumber(f[i+1]), x=tonumber(f[i+2]), heading=tonumber(f[i+3])}
    end
    local p = sample(point(2), point(6), tonumber(f[10]))
    if f[11] == 'hidden' then
        assert(f[12] == 'hidden' and p == nil, name)
    else
        assert(p and math.abs(p.x - tonumber(f[11])) < 1e-6, name)
        assert(math.abs(p.heading - tonumber(f[12])) < 1e-6, name)
    end
end
assert(count >= 12)
local a = {life=1, time=0, x=1, heading=10}
for _, key in ipairs({'life', 'time', 'x', 'heading'}) do
    local b = {life=1, time=1, x=2, heading=20}
    b[key] = math.huge
    assert(not pcall(sample, a, b, 0))
    b[key] = nil
    assert(not pcall(sample, a, b, 0))
end
print('Lua motion cases passed', count)
