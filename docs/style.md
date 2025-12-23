# Typography Style Guide

The DeepSoul app uses a carefully selected typography system to ensure readability and visual harmony across all screens.

## Font Families

Our application uses **Noto Sans** for English text and **Noto Sans TC** for Traditional Chinese text, providing excellent multilingual support with a consistent visual style.

## Font Weights

| Weight | Classification | Tailwind Class  | Usage                            |
| ------ | -------------- | --------------- | -------------------------------- |
| 100    | Thin           | `font-base_100` | Decorative elements, subtle text |
| 300    | Light          | `font-base_300` | Secondary information            |
| 400    | Regular        | `font-base_400` | Default body text                |
| 500    | Medium         | `font-base_500` | Section headers, emphasis        |
| 700    | Bold           | `font-bold_700` | Primary headings                 |
| 900    | Black          | `font-bold_900` | Hero text, high impact           |

## Font Size Scale

| Name | Tailwind Class | Size | Line Height | Usage                |
| ---- | -------------- | ---- | ----------- | -------------------- |
| xs   | `text-xs`      | 12px | 16px        | Fine print, captions |
| sm   | `text-sm`      | 14px | 20px        | Secondary text       |
| base | `text-base`    | 16px | 24px        | Body text            |
| lg   | `text-lg`      | 18px | 28px        | Prominent body text  |
| xl   | `text-xl`      | 20px | 28px        | Subheadings          |
| 2xl  | `text-2xl`     | 24px | 32px        | Section headings     |
| 3xl  | `text-3xl`     | 30px | 36px        | Major headings       |
| 4xl  | `text-4xl`     | 36px | 40px        | Hero headings        |

## Common Combinations

### Content Text

- Body: `font-base_400 text-base` (16px Regular)
- Small: `font-base_400 text-sm` (14px Regular)
- Caption: `font-base_300 text-xs` (12px Light)

### Headings

- Main: `font-bold_700 text-2xl` (24px Bold)
- Section: `font-base_500 text-xl` (20px Medium)
- Subsection: `font-base_500 text-lg` (18px Medium)

### UI Elements

- Buttons: `font-base_500 text-base` (16px Medium)
- Labels: `font-base_400 text-sm` (14px Regular)
- Navigation: `font-base_500 text-sm` (14px Medium)

## Implementation Example

```tsx
// Regular body text
<Text className="font-base_400 text-base">
  这是正常的文字内容。This is regular body text.
</Text>

// Section heading
<Text className="font-base_500 text-xl">
  中文标题 Section Heading
</Text>

// Feature heading
<Text className="font-bold_700 text-2xl">
  重要功能标题 Feature Heading
</Text>
```
