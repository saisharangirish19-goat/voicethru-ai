# ElevenLabs Agent Configuration

Local copy of the ElevenLabs Conversational AI agent setup. The actual live configuration is managed on the **ElevenLabs dashboard** — these files are for version control and context only.

## Files

- **`instruction.md`** — Agent system prompt (copy-paste into ElevenLabs dashboard > Agent > System Prompt)
- **`tools.json`** — Client tool definitions (copy-paste each tool via JSON mode in ElevenLabs dashboard > Agent > Tools > Add client tool > Edit as JSON)

## Tool JSON Structure

Each tool in `tools.json` must follow this exact structure for the ElevenLabs dashboard to accept it.

### Top-level tool object

```json
{
  "type": "client",
  "name": "tool_name",
  "description": "What the tool does",
  "disable_interruptions": false,
  "force_pre_tool_speech": "auto",
  "tool_call_sound": null,
  "tool_call_sound_behavior": "auto",
  "tool_error_handling_mode": "auto",
  "execution_mode": "immediate",
  "assignments": [],
  "expects_response": true,
  "response_timeout_secs": 10,
  "parameters": [],
  "dynamic_variables": {
    "dynamic_variable_placeholders": {}
  }
}
```

### Parameter types

**String parameter:**
```json
{
  "id": "param_name",
  "type": "string",
  "value_type": "llm_prompt",
  "description": "What this param is for",
  "dynamic_variable": "",
  "constant_value": "",
  "enum": null,
  "is_system_provided": false,
  "required": true
}
```

**String with enum (restricted values):**
```json
{
  "id": "action",
  "type": "string",
  "value_type": "llm_prompt",
  "description": "The action to perform.",
  "dynamic_variable": "",
  "constant_value": "",
  "enum": ["add", "update", "remove"],
  "is_system_provided": false,
  "required": true
}
```

**Number parameter:**
```json
{
  "id": "quantity",
  "type": "number",
  "value_type": "llm_prompt",
  "description": "Quantity of the item.",
  "dynamic_variable": "",
  "constant_value": "",
  "enum": null,
  "is_system_provided": false,
  "required": false
}
```

**Boolean parameter:**
```json
{
  "id": "confirm",
  "type": "boolean",
  "value_type": "llm_prompt",
  "description": "Set to true to confirm.",
  "dynamic_variable": "",
  "constant_value": "",
  "enum": null,
  "is_system_provided": false,
  "required": true
}
```

**Array parameter (e.g., list of strings):**
```json
{
  "id": "items",
  "type": "array",
  "description": "List of item names.",
  "items": {
    "id": "items_item",
    "type": "string",
    "value_type": "llm_prompt",
    "description": "An item name",
    "dynamic_variable": "",
    "constant_value": "",
    "enum": null,
    "is_system_provided": false,
    "required": false
  },
  "required": false,
  "value_type": "llm_prompt"
}
```

### Important notes

- `constant_value` must be `""` (empty string), never `null` — the dashboard rejects `null`
- Array `items` must have `"required": false` — even if the array param itself is required
- `value_type` is always `"llm_prompt"` for params the LLM fills in
- `dynamic_variable` and `constant_value` are always `""` for LLM prompt params
- `enum` is `null` when not restricting values, or an array of strings when restricting
- `is_system_provided` is always `false` for custom params
- Each tool in the JSON array is added as a **separate** client tool on the dashboard (paste one at a time)

## How It Works

1. Agent is created on the ElevenLabs dashboard with the system prompt and tools
2. Agent ID is saved in `.env` as `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`
3. The app uses the ElevenLabs Realtime Agents SDK to connect via WebRTC
4. When the agent calls a tool, the SDK triggers a client-side handler in our app
5. The handler executes the action (update UI, modify cart, etc.) and returns a response to the agent

## Updating

When changing the agent prompt or tools:

1. Update the files here first
2. Copy the changes to the ElevenLabs dashboard
3. Commit the updated files for version control
