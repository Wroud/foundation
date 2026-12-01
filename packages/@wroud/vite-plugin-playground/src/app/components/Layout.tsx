import type { IndexComponentProps } from "@wroud/vite-plugin-ssg";
import {
  Html,
  Body,
  Head,
  Link,
  Script,
} from "@wroud/vite-plugin-ssg/react/components";
import { themeInitScript } from "../theme.js";
import logoUrl from "@wroud/vite-plugin-playground/assets/logo.svg?url";
import layoutUrl from "@wroud/vite-plugin-playground/assets/Layout.css?url";

interface Props extends IndexComponentProps {
  children?: React.ReactNode;
}

export function Layout({ children }: Props) {
  return (
    <Html lang="en" className="twp:h-full" suppressHydrationWarning>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <title>Playground</title>
        <Link rel="icon" type="image/svg+xml" href={logoUrl} />
        <Link rel="stylesheet" href={layoutUrl} />
      </Head>
      <Body className="twp:flex twp:h-full twp:bg-white twp:antialiased twp:dark:bg-zinc-900 twp:overflow-hidden">
        <div className="twp:w-full">{children}</div>
      </Body>
    </Html>
  );
}
