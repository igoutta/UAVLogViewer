import MarkdownIt from "markdown-it";

// As GitHub names the sections: "Write one" is write-one
const slug = (title) =>
    title
        .toLowerCase()
        .replaceAll(/[^\w\- ]/g, "")
        .replaceAll(" ", "-");

const markdown = new MarkdownIt();
const { escapeHtml } = markdown.utils;
Object.assign(markdown.renderer.rules, {
    heading_open: (tokens, i) =>
        `<${tokens[i].tag} id="guide-${slug(tokens[i + 1].content)}">`,
    // to a section, or to another site. The address of the page is the route, not the section
    link_open(tokens, i) {
        const href = tokens[i].attrGet("href");
        return href.startsWith("#")
            ? `<a href="./#/guide" @click.prevent="goTo('guide-${href.slice(1)}')">`
            : `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">`;
    },
    code_inline: (tokens, i) =>
        `<code v-pre>${escapeHtml(tokens[i].content)}</code>`,
    // one expression in each line
    fence: (tokens, i) =>
        tokens[i].content
            .trimEnd()
            .split("\n")
            .map((code) => `<GuideExample code="${escapeHtml(code)}" />`)
            .join("\n"),
});

const component = (text) => `<template>
<article class="guide">
${markdown.render(text)}</article>
</template>
<script setup>
import GuideExample from "@/features/guide/GuideExample.vue";
const goTo = (id) => document.getElementById(id).scrollIntoView();
</script>`;

// Vite plugin: importing a .md file gives a Vue component with its text. It is made at build time, so
// the app has no Markdown library, and the guide is the same file that GitHub shows.
export default function guide() {
    return {
        name: "guide",
        enforce: "pre",
        transform: (code, id) =>
            id.endsWith(".md") ? { code: component(code), map: null } : null,
        // the Vue plugin reads the file again when it changes
        handleHotUpdate(context) {
            if (context.file.endsWith(".md")) {
                const { read } = context;
                context.read = async () => component(await read());
            }
        },
    };
}
