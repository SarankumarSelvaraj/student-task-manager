# SmartMeet Web — Project Skill

This steering file captures the full code structure, conventions, and patterns
used in the **web_smartmeet** React + TypeScript application so Kiro can
generate consistent, project-native code every time.

---

## 1. Tech Stack

| Layer | Library / Tool |
|---|---|
| Framework | React 18 (Vite, TypeScript) |
| UI Library | MUI v6 (`@mui/material`) |
| State Management | Redux Toolkit + RTK Query (`@reduxjs/toolkit`) |
| Routing | React Router v7 |
| Forms | Formik + Yup |
| Date handling | Day.js + Moment.js |
| Notifications | Notistack (`enqueueSnackbar`) |
| Charts | Recharts |
| Socket | socket.io-client |
| Styling helpers | `createStyles` (project-local, see `src/components/mui/MuiStyle.ts`) |
| Fonts | Satoshi (OTF, local) |

---

## 2. Folder Structure

```
src/
├── App.tsx                    # Root component, routes
├── assets/
│   ├── fonts/                 # Satoshi OTF files
│   ├── images/                # PNG/JPG assets; exported via images/index.ts → IMAGES
│   ├── lottie/                # Lottie JSON animations
│   └── svgs/                  # One .tsx file per SVG icon component
├── components/
│   ├── fields/                # Reusable input/button fields (ButtonField, etc.)
│   ├── mui/                   # MUI wrappers and style helpers (MuiStyle.ts)
│   └── views/                 # Reusable view components (cards, detail views, etc.)
├── configs/
│   ├── apiURL.ts              # END_POINT object (all API paths)
│   ├── index.ts               # Re-exports COLOR, FONT_SIZE, FONT_WEIGHT, KEYS, routerURLs
│   └── s3.ts                  # Contabo storage upload helpers
├── entities/                  # TypeScript interfaces / entity types
├── hooks/
│   ├── index.ts               # Barrel export for all hooks
│   └── use*.ts                # Custom hooks (useAuth, useDebounce, useProfileImageUrl, …)
├── pages/                     # Route-level page components
│   └── auth/                  # Auth-specific pages (VoiceRecordPage, etc.)
├── redux/
│   └── service/               # RTK Query service files (meetingsService, etc.)
└── utils/
    ├── constants.ts           # Enums, constants (MEETING_STATUS, ROLE, etc.)
    ├── helpers.tsx            # Pure helper functions (getMeetingStatusDetails, etc.)
    └── workDetailsData.ts     # Domain-specific data helpers
```

---

## 3. File Header Convention

Every source file starts with this comment block:

```ts
/*************************************************
 * SmartMeet
 * <FileName>.tsx
 * Created by <AuthorName> on DD/MM/YYYY
 * Copyright @
 *************************************************/
```

---

## 4. Styling Pattern — `createStyles`

Styles are **never** written inline as plain objects scattered through JSX.
They are always defined at the bottom of the file using `createStyles`:

```ts
import { createStyles } from "../mui/MuiStyle";

const styles = createStyles({
  container: {
    display: "flex",
    alignItems: "center",
  },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 20,
    objectFit: "cover",
  },
});
```

Then consumed via `style={styles.container}` (for plain HTML/img) or
`sx={styles.someKey}` (for MUI components that accept `sx`).

Design tokens come from `../../configs` (never hard-code raw hex values):

```ts
import { COLOR, FONT_SIZE, FONT_WEIGHT } from "../../configs";
```

Common tokens:
- `COLOR.grey100` … `COLOR.grey900`, `COLOR.white`, `COLOR.primary1`,
  `COLOR.primary2`, `COLOR.gradient4`, `COLOR.primaryGradient`,
  `COLOR.blue2A`, `COLOR.error100`, `COLOR.secondary4` … `COLOR.secondary18`
- `FONT_SIZE.xs`, `FONT_SIZE.sm`, `FONT_SIZE.md`, `FONT_SIZE.lg`
- `FONT_WEIGHT.medium`, `FONT_WEIGHT.bold`, `FONT_WEIGHT.semiBold`

---

## 5. Component Conventions

### 5.1 Named exports only

```ts
// ✅ Correct
export function MyComponent({ prop }: Props) { … }

// ❌ Avoid default exports
export default function MyComponent() { … }
```

### 5.2 Props type at the top

```ts
type MyComponentProps = {
  title: string;
  items?: any[];
  onSelect?: (id: string) => void;
};

export function MyComponent({ title, items, onSelect }: MyComponentProps) { … }
```

### 5.3 Sub-render functions inside the component

Complex render logic is split into internal `render_*` functions:

```ts
const render_header = () => (
  <Box sx={styles.header}>
    <Typography>{title}</Typography>
  </Box>
);

return (
  <>
    {render_header()}
    {render_body()}
  </>
);
```

### 5.4 Popover pattern

Popovers use local state for `anchorEl`:

```ts
const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
```

```tsx
<Popover
  open={Boolean(anchorEl)}
  anchorEl={anchorEl}
  onClose={() => setAnchorEl(null)}
  anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
  transformOrigin={{ vertical: "top", horizontal: "left" }}
  PaperProps={{ sx: { p: 2, width: 350 } }}
>
  …
</Popover>
```

---

## 6. Hooks

### 6.1 Location

Custom hooks live in `src/hooks/` as `use<Name>.ts`.
All hooks are barrel-exported from `src/hooks/index.ts`.

### 6.2 After creating a hook, add it to the barrel

```ts
// src/hooks/index.ts
export * from "./useMyNewHook";
```

### 6.3 `useProfileImageUrl` — presigned image URL hook

Handles S3/Contabo presigned URLs with an in-memory 5-minute cache:

```ts
import { useProfileImageUrl } from "../../hooks";

const url = useProfileImageUrl(path, meetingId);
```

Returns `""` if `path` is falsy; returns the path as-is if it starts with `http`.

---

## 7. ProfileImage Component

Preferred way to render any user profile picture:

```tsx
import { ProfileImage } from "../../components/views/ProfileImage";

<ProfileImage
  path={user.profileUrl}   // relative path or full URL
  meetingId={meetingId}    // optional, used for presigned URL generation
  size={32}                // optional, defaults to 20
  style={{ borderRadius: "50%" }}  // optional extra CSS
/>
```

Falls back to `IMAGES.profileIcon` on error or when `path` is empty.

---

## 8. SVG Icons

Each icon is a `.tsx` file in `src/assets/svgs/`.
Icons accept optional `width`, `height`, and `color` props.

```ts
// src/assets/svgs/MyIcon.tsx
type Props = { width?: number; height?: number; color?: string };

export function MyIcon({ width = 16, height = 16, color = "#000" }: Props) {
  return (
    <svg width={width} height={height} viewBox="0 0 16 16" fill="none">
      <path d="…" fill={color} />
    </svg>
  );
}
```

Export from a barrel file if one exists (`src/assets/svgs/index.ts`).

---

## 9. API Endpoints — `END_POINT`

All API URLs live in `src/configs/apiURL.ts` inside the `END_POINT` object,
grouped by domain:

```ts
END_POINT.meetings.create         // "/api/meetings/create"
END_POINT.users.getById           // "/api/users/getById"
END_POINT.contaboStorageUrl       // "https://storage.smartmeet.ai"
```

Never hard-code base URLs or paths elsewhere.

---

## 10. RTK Query Services

Services live in `src/redux/service/`.
Mutation names follow `use<Action><Entity>Mutation`.
Lazy query names follow `useLazy<Entity>Query`.

```ts
import {
  useGetPresignedURLMutation,
  useLazyGetMeetingByIdQuery,
} from "../../redux/service/meetingsService";

const [getPresignedURL] = useGetPresignedURLMutation();
const [getMeetingById, { data, isLoading }] = useLazyGetMeetingByIdQuery();
```

---

## 11. Notifications (Notistack)

```ts
import { enqueueSnackbar } from "notistack";

enqueueSnackbar("Meeting updated successfully", { variant: "success" });
enqueueSnackbar("Something went wrong", { variant: "error" });
```

---

## 12. Navigation

```ts
import { useNavigate } from "react-router-dom";
import { routerURLs } from "../../configs";

const navigate = useNavigate();
navigate(routerURLs.user.meetingDetails + `?id=${id}`);
```

For new-tab navigation use `window.open(path, "_blank", "noopener,noreferrer")`.

---

## 13. Constants & Enums

All constants/enums come from `src/utils/constants.ts`.

Key enums:

```ts
MEETING_STATUS.upComing | onGoing | processing | processed | published | cancelled
MEETING_PERMISSION.host | coHost
ROLE.superAdmin | admin | user
PLATFORM.zoom | gmeet | smartMeet
REPEAT_TYPE_VALUES.daily | weekly | monthly
```

---

## 14. Entity / Interface Conventions

Interfaces live in `src/entities/` and are prefixed with `I`:

```ts
interface IParticipant { … }
interface IMeetingDetails { … }
interface IUser { … }
interface IOrganization { … }
```

---

## 15. Image Assets

```ts
import IMAGES from "../../assets/images";

<img src={IMAGES.profileIcon} … />
<img src={IMAGES.noMeeting} … />
```

All image paths are centralized in `src/assets/images/index.ts` and exported
as the default `IMAGES` object.

---

## 16. Participant / Avatar Pattern

The `ParticipantAvatars` component renders a row of overlapping profile images
with a `+N` overflow badge and optional popovers for assigning/viewing users.

```tsx
<ParticipantAvatars
  participants={meeting.participants}
  assignParticipants={meeting.participants}
  meetingStatus={meeting.status}
  maxVisibleAvatars={3}
  isEditMode={false}
  isCurrentUserHost={true}
  variant="default"          // "default" | "icon"
  onParticipantsChange={(p) => setParticipants(p)}
  meetingId={meeting._id}
/>
```

---

## 17. Code-Quality Rules

- Never hard-code colors, font sizes, or font weights — always use design tokens.
- Never default-export components or hooks.
- Always handle `onError` for `<img>` tags (fall back to `IMAGES.profileIcon`).
- Avoid `any` types where a proper interface exists.
- Use `@ts-ignore` only as a last resort, with a comment explaining why.
- Keep render logic modular with `render_*` helper functions inside the component.
- Use `optional chaining (?.)` and `nullish coalescing (??)` defensively.
- Barrel-export any new hook from `src/hooks/index.ts`.
- Barrel-export any new view/component from its nearest `index.ts` if one exists.
