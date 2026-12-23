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

## Opening a link's draft from an in-product message

An in-product message can open Rovo Chat on the current site with a link's prompt as an editable
draft. Pass the button URL the message is configured with, or the link's fields:

```ts
import { openChatLinkDraft } from '@atlaskit/rovo-triggers/chat-link-draft';

openChatLinkDraft({ url: buttonUrl });
openChatLinkDraft({ prompt: 'Summarize the pages I worked on this week', surface: 'mini-modal' });
```

- The prompt is never sent. Chat shows it as an editable draft.
- Pass only copy the message is configured with. When the page loads the link, the prompt is part
  of the request URL, where request logs can keep it, so never pass text the user typed or text
  taken from the page.
- The result reports what the helper did, not what the user sees. `'opened'` means something on
  the page claimed the launch during the call, not that the draft is on screen. `'navigated'`
  means the helper started loading the link; a page that does not open Chat from a link will
  reload and show no draft. A launch goes one way or the other, so the draft is delivered at most
  once.
- A button URL's `atlOrigin` is carried into the link when the page loads it, so the landing is
  attributed to the click. Only its shape is checked here; the page validates it. An `atlOrigin`
  already in the page's address belongs to an earlier visit and is left out. When Chat takes the
  launch in place there is no page load and no `origin landed` event; Chat records the origin ID
  with its `rovoChatLink handled` event instead. A typed call passes the message's origin as
  `atlOrigin`, and a campaign ID as `campaign`, which a URL carries as `rovoChatCampaign`.
- From a URL only the Chat query params and `atlOrigin` are read, with the rules a direct link
  goes through. The URL you pass is never loaded. Of the fields passed beside `url`, only
  `isChatLink: true` is read: the URL is then a Chat link without `rovoChatPathway=chat`. Set it
  only when the button itself opens Chat, since other pathways carry a prompt too. A draft from
  such a URL keeps its review banner.
- Chat takes the launch in place when its host sets `linkDraftsEnabled` on
  `ChatOpenerSubscriber`, Rovo is enabled and the helper's gates are on. The draft opens in
  a new conversation without a reload and the call returns `'opened'`. Otherwise the helper
  loads the link on the current site and returns `'navigated'`. If loading it would replace
  Chat state, the helper returns `'blocked'` instead (see below).
- Chat keeps text and attachments the user already has unsent in a new chat, as far as they are
  saved to the new chat's draft. It opens as it is, the prompt is dropped, and the call still
  returns `'opened'`.
- Of two launches Chat takes before it has inserted the first prompt, only the later prompt
  appears. Both calls return `'opened'`.
- The link the page loads carries the requested `surface` as `rovoChatSurface`, and Chat opens
  in it as it does when it takes the launch in place. A Chat that is already open stays as it
  is, and the host can still open another surface: Jira opens the mini-modal when an issue view
  covers the sidebar (for a link in the address, only with the `agent-session-card` experiment
  on), and a host without the mini-modal opens the sidebar. On the page that
  loads the link, the surface needs `rovo_chat_campaign_new_params` and
  `rovo_chat_url_param_fixes`. Without them Chat opens
  in the host's default surface.
- A claim is final. If a subscriber throws after the launch was claimed, the call still returns
  `'opened'` and the page does not load the link; the claimer owns delivery and recovery. If a
  subscriber throws and nothing claimed the launch, the page loads the link as usual. Either way
  the error is thrown again afterwards for error tracking.
- Pass `{ loadLink: false }` as the second argument when the page must not reload. A launch that
  nothing on the page takes then returns `'blocked'`.
- A button URL that only opens the skill browser, with `rovoChatSkill=:browse` and no prompt, opens
  it with an empty draft, as the same direct link does.
- Input that is not a chat link with a prompt returns `'rejected'` and does nothing. On
  `'rejected'` a caller can do what it did before the helper, such as loading its button URL.
- The page is not loaded again when its own address already carries Chat state: any `rovoChat`
  param Chat reads from a URL, other than the cloud ID, `rovoChatSurface` and a plain
  `rovoChatPathway=chat`, or a `rovoPendingChatId`. That covers Home's Chat page in a Space, the Library or a conversation, and
  a page with an earlier link Chat has not consumed yet, also once Chat has taken that link out
  of the address but not shown its prompt. A key Chat does not read, such as
  `rovoChatCampaign`, does not count, because Chat never removes it. Loading the link there
  would replace that state, so if nothing on the page claims the launch the call returns `'blocked'` and does nothing. On `'blocked'` a caller should do nothing
  either: loading its own link would discard the same state.
- The helper is behind the `rovo_chat_campaign_new_params` gate and also needs
  `rovo_chat_url_param_fixes` so that Chat keeps the page's own query and hash when it removes
  the prompt. With either gate off, every call returns `'rejected'` and does nothing.
- The prompt is read as a link's prompt is, so it can be a serialized Atlassian Document Format
  document as well as plain text.
- Do not publish the `chat-link-draft` event yourself. It is not replayed to late subscribers, and
  the postMessage bridge drops it, so frames and extensions cannot use it.

## Sending a link's prompt from an in-product button

An in-product button can send its link's prompt and skill on click, the way Rovo Chat sends a
prompt on click today:

```ts
import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { sendChatLink } from '@atlaskit/rovo-triggers/chat-link-send';
import { usePublish } from '@atlaskit/rovo-triggers/main';

const publish = usePublish('ai-mate');
const onClick = () => {
  if (FeatureGates.checkGate('rovo_chat_campaign_new_params')) {
    sendChatLink({ url: buttonUrl, source: 'post-office-marketing', publish });
  } else {
    sendAsBefore();
  }
};
```

- Pass the button's configured URL, never the page's address, and the `publish` function from
  `usePublish`, so the event carries what that hook adds. The URL is read with the rules of a
  direct link, as a Chat link whatever its `rovoChatPathway`: the button opens Chat.
- `rovoChatSurface=sidebar` or `mini-modal` requests that panel. The host product decides the
  panel Chat opens in, including when Chat is already open. The event is marked `consumeOnce`, so
  one Chat sends it, even while Chat moves to another panel and two Chats are on the page.
- `rovoChatSkill=<slug>` sends one skill chip followed by the prompt exactly as written, or the
  chip alone. A slash, a web address or backticks in the prompt stay text. A skill the user cannot
  use is sent as written. Skills need `rovo_chat_url_param_fixes`; without it the prompt is sent
  alone.
- `rovoChatSkill=:browse` without a prompt sends nothing: `openChatLinkDraft` opens the skill
  browser in place, and when nothing on the page takes it, Chat opens without it. The page is
  never reloaded. With a prompt, the prompt is sent alone and the skill browser does not open.
- Call it only while `rovo_chat_campaign_new_params` is on. The caller owns the rollout branch,
  so the old handling stays visible at the call site.
- A URL that cannot be read, or one with nothing to send, opens Chat empty and sends nothing.
- Each click on a URL that can be read records one `rovoChatLink handled` outcome, behind
  `rovo_chat_campaign_attribution`, with the origin ID of the URL's `atlOrigin` and its
  `rovoChatCampaign`. A click it publishes for has entry `send`: no draft was requested, and the
  applied panel repeats the requested one, because nothing on that path reports back which panel
  opened. The skill browser opened in place is recorded by the draft helper, with entry `helper`.
  A URL that cannot be read records nothing.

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
