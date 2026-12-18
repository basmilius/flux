---
outline: deep

props:
    -   name: avatar-alt
        description: A brief description of the image that is shown.
        type: string
        optional: true

    -   name: avatar-fallback
        description: How the fallback to initials should look.
        type: [ '"colorized"', '"neutral"' ]
        optional: true
        default: colorized

    -   name: avatar-fallback-icon
        description: The icon that is used within the fallback.
        type: FluxIconName
        optional: true
        default: user

    -   name: avatar-fallback-initials
        description: The initials that are used for the fallback.
        type: string
        optional: true

    -   name: avatar-src
        description: The URL of the image that is used in the avatar.
        type: string
        optional: true

    -   name: is-received
        description: Use a received appearance.
        type: boolean
        optional: true

    -   name: is-typing
        description: Show a typing indicator instead of the slot content.
        type: boolean
        optional: true

    -   name: posted-by
        description: The name of the comment's author. Shown when `is-received` is true.
        type: string
        optional: true

    -   name: posted-on
        description: The moment the comment was posted. Used to render a relative timestamp.
        type: DateTime
        optional: true

slots:
    -   name: default
        description: The contents of the comment.

requiredIcons:
    - user
---

# Comment

This component shows a message from a user, with an avatar and a relative timestamp. The default slot holds the message. Set `is-received` for a message from someone else, which changes its appearance and shows the name of the author.

::: render
render=../code/components/comment/preview.vue
:::

<FrontmatterDocs/>

## Examples

::: example Incoming || An incoming comment that is used within a message thread.
example=../code/components/comment/incoming.vue
:::

::: example Outgoing || An outgoing comment that is used within a message thread.
example=../code/components/comment/outgoing.vue
:::

::: example Typing || An indication that someone is typing a message.
example=../code/components/comment/typing.vue
:::

## Used components

- [Avatar](./avatar)
