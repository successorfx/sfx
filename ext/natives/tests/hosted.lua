-- Run from the repository root with Lua 5.3 or 5.4.
local root = 'ext/natives/'
local declarations = [[
native 'TEST_CLIENT' ns 'CFX' apiset 'client'
native 'TEST_DEFAULT' ns 'CFX'
native 'TEST_SHARED' ns 'CFX' apiset 'shared'
native 'TEST_HOSTED' ns 'CFX' apiset 'client' game 'gta6'
native 'TEST_SERVER' ns 'CFX' apiset 'server'
native 'TEST_OTHER' ns 'CFX' apiset 'client' game 'gta5'
native 'TEST_ALTERNATE' ns 'CFX' apiset 'shared' game 'rdr3'
]]

local function generate(format)
    local lines = {}
    local env = setmetatable({ arg = { 'hosted', format } }, { __index = _G })
    env._G = env
    env.print = function(line)
        lines[#lines + 1] = line
    end

    -- The fixture has no annotations. Assign each declaration a synthetic ID.
    local nextId = 0
    local modules = {
        dkjson = {},
        cfx = { hash = function()
            nextId = nextId + 1
            return nextId
        end },
    }
    env.require = function(name)
        return assert(modules[name], 'Unexpected module: ' .. name)
    end
    env.loadfile = function(path, mode, scope)
        if path == 'inp/natives_cfx.lua' then
            return assert(load(declarations, 'fixture', mode, scope))
        end
        assert(path == 'codegen_types.lua', 'Unexpected input: ' .. path)
        return assert(loadfile(root .. path, mode, scope))
    end
    env.dofile = function(path)
        assert(path == 'codegen_out_' .. format .. '.lua', 'Unexpected generator: ' .. path)
        return assert(loadfile(root .. path, 't', env))()
    end
    assert(loadfile(root .. 'codegen.lua', 't', env))()
    return table.concat(lines, '\n')
end

local function check(output, pattern, expected)
    for name in output:gmatch(pattern) do
        assert(expected[name], 'Unexpected or duplicate binding: ' .. name)
        expected[name] = nil
    end
    for name in pairs(expected) do
        error('Missing binding: ' .. name)
    end
end

local lua = generate('lua')
assert(load(lua, 'generated bindings', 't', {}))
check(lua, 'function Global%.([%w_]+)%(', {
    TestClient = true, TestDefault = true, TestShared = true, TestHosted = true,
})
check(generate('pointer_args'), '// CFX/([%w_]+)', {
    TEST_CLIENT = true, TEST_DEFAULT = true, TEST_SHARED = true, TEST_HOSTED = true,
})
print('hosted: 4 of 7 declarations selected in both outputs')
