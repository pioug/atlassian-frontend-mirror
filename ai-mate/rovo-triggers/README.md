# Rovo Triggers

_(formerly conversation-assistant-pubsub)_

Provides various trigger events to drive Rovo Chat functionality, such as a publish-subscribe and
URL parameter hooks

## Example usage

### Publish

```ts
import { usePublish } from "@atlaskit/rovo-triggers";

const YourComponent = () => {
    const publish = usePublish('ai-mate');

    const handleClick = () => {
        publish({
            type: "message-send",
            data: "hello Rovo Chat",
            source: "my-source", // source is used for analytics
        })
    }

    return (
        <div>
            <button onClick={handleClick}>
                Send message onbehalf of user in Rovo Chat
            </button>
        </div>
    );
}
```

### Subscribe

```ts
import { useSubscribe } from "@atlaskit/rovo-triggers";

const YourComponent = () => {
    const [message, setMessage] = useState('Waiting for messages...');

    useSubscribe({ topic: 'ai-mate' }, ({ type, data }) => {
        if(type === 'message-received') {
            setMessage(data)
        }
    });

    return (<div>{message}</div>);
}
```

#### Subscribe (TriggerLatest)

```ts
import { useSubscribe } from "@atlaskit/rovo-triggers";

const YourComponent = () => {
    const [message, setMessage] = useState('Waiting for messages...');

    // This subscription will trigger immediately if an event has already been published to the 'ai-mate' topic
    useSubscribe({ topic: 'ai-mate', triggerLatest: true }, ({ type, data, source }) => {
        if(type === 'message-received') {
            setMessage(data)
        }
    });

    return (<div>{message}</div>);
}
```

#### Consume once

Publishers can mark an event as `consumeOnce: true` when only one mounted instance of a
consumer should process that event. Subscribers opt into this behavior with a stable
`consumeOnceKey`; subscribers sharing the same key will process a `consumeOnce` event once total.
Subscribers without a `consumeOnceKey` continue to observe the event normally.

The delivery id used to deduplicate a publish is generated internally by `rovo-triggers` and is not
exposed in the event payload. This deduplicates one publish fanout across multiple mounted
subscribers; separate publish calls are treated as separate events.

```ts
const YourComponent = () => {
    useSubscribe({ topic: 'ai-mate', consumeOnceKey: 'your-consumer' }, ({ type, data }) => {
        if(type === 'message-send') {
            sendMessage(data)
        }
    });
}
```

```ts
const AnotherComponent = () => {
    const publish = usePublish('ai-mate');

    const handleClick = () => {
        publish({
            type: 'message-send',
            source: 'my-source',
            consumeOnce: true,
            data: { prompt: 'hello Rovo Chat' },
        })
    }
}
```

### Subscribe All

**Note** - Avoid using this. Right now it's only intended to be a proxy for Rovo Chat to trigger
open when new events are published, if it isn't already open.

```ts
import { useSubscribeAll } from "@atlaskit/rovo-triggers";

const YourComponent = () => {
    useSubscribeAll(() => {
        console.log('pubsub received an event')
        // do something like open the Rovo Chat panel
    });
  });
}
```

### Conditionally run subscriptions

You can conditionally call a subscription that uses `triggerLatest` by conditionally rendering the
`<Subscriber />` component. This can be useful to ensure your state is in the optimal place before
triggering it's the subscription (e.g no longer loading)

```ts
const YourComponent = ({ startSubscription }: { startSubscription: boolean }) => startSubscription ? (
        <Subscriber
          topic={topic}
          triggerLatest={true}
          onEvent={({ type, data }) => {
            if (type === 'message-send') {
              setMsg(`${data} received at ${new Date().toLocaleTimeString()}`);
              setCount(count + 1);
            }
          }}
        />
      ) : null
```

## Registering new events

Events are a combination of a topic and an event type. As such you can register a new event type by
either:

- Creating a new `Topic`, and leveraging the existing `EventTypes`
- Creating a new `Topic`, and also creating some new `EventTypes` to be used
- Creating another `EventType` to be used against an existing `Topic`

This may change as the utility and typings evolve when continuing to build integrations with this
package.

### Topics

The `ai-mate` topic is reserved for `conversation-assistant` events and is the only one that
currently exists. Watch this space.

### EventTypes

Event types represent actions that have taken place in Rovo Chat, or actions you'd like to trigger
within Rovo Chat. As long as there's a registered `publish` event to the `ai-mate` topic, you can
subscribe to it.

This will be documented as integrations are developed.

## Params utility

Rovo Chat uses a strongly typed set of query params encoded to `rovoChat` which can be used
consistently across products.

These values can be used to trigger state changes, routing, actions, for example.

- `clearPageRovoParams` - Removes rovoChat param and it’s value from the address bar.

- `updatePageRovoParams` - Sets or removes `rovoChat` params in the address bar without reloading
  the page; this is helpful to continually update the URL for bookmarking or sharing. Behind
  `rovo_chat_url_param_fixes`, it changes the params you pass (an `undefined` value removes one)
  and keeps the rest of the query string and the hash. Assigning a different conversation ID or removing it
  clears the previous trigger, agent and journey unless you supply them for the new target. Opening a different conversation also clears omitted launch inputs such as
  the previous prompt and preview. Updating the same ID preserves that context. Otherwise it rebuilds the URL from the pathname with
  `addRovoParamsToUrl`, so only the params you pass remain.

- `addRovoParamsToUrl` - You can call this directly to add `rovoChat` params to an arbitrary URL
  string, so let’s say you want to redirect from embedded
  panel to Atlas and do a certain thing, you can call this and pass all the required data to ensure
  its’ picked up and triggers the right thing on Atlas

- `getRovoParams` - The main method you’d use to execute on the values in the rovo params, so you
  can do Atlas page routing, or trigger actions in the embedded experience (differentiated by
  `UIConfig.fullScreen=false`)

Here are some examples of how you might use `getRovoParams` resulting value:

- Open new chat `{ pathway: 'chat' }`
- Open specific chat `{ pathway: 'chat', conversationId: '123' }`
- Open new chat with specific agent `{ pathway: 'chat', agentId: '456' }`
- Open specific chat with specific agent
  `{ pathway: 'chat', conversationId: '123', agentId: '456' }`
- Open new chat and send message `{ pathway: 'chat', prompt: 'What should I work on next?' }`
- Open specific chat and send message
  `{ pathway: 'chat', conversationId: '123', prompt: 'What should I work on next?' }`
- Open a chat with Rovo journey attribution
  `{ pathway: 'chat', rovoJourneyId: '00000000-0000-4000-8000-000000000001' }`
- Open specific chat with specific agent and send message
  `{ pathway: 'chat', conversationId: '123', agentId: '456', prompt: 'What should I work on next?' }`
- Browse agents `{ pathway: 'agents-browse' }`
- View agent details `{ pathway: 'agents-browse', agentId: '456' }`
- Open create agent experience `{ pathway: 'agents-create' }`
