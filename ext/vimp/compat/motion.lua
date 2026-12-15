-- Independent Lua implementation of the synthetic motion cases.
local function sample(a, b, time)
    local values = {time, a.time, b.time, a.x, b.x, a.heading, b.heading, a.life, b.life}
    for i = 1, 9 do
        local v = values[i]
        assert(type(v) == 'number' and v == v and math.abs(v) < math.huge, 'invalid sample')
    end
    for _, life in ipairs({a.life, b.life}) do
        assert(life >= 0 and life <= 9007199254740991 and life % 1 == 0, 'invalid life')
    end
    if b.life < a.life or b.time <= a.time or time <= a.time then
        return {x = a.x, heading = a.heading % 360}
    end
    if time >= b.time then return {x = b.x, heading = b.heading % 360} end
    if a.life ~= b.life then return nil end
    local ratio = (time - a.time) / (b.time - a.time)
    local delta = (b.heading - a.heading) % 360
    if delta >= 180 then delta = delta - 360 end
    return {x = a.x + ratio * (b.x - a.x), heading = (a.heading + ratio * delta) % 360}
end
return sample
