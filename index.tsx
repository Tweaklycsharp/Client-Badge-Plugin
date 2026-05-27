/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { BadgePosition, ProfileBadge as CustomProfileBadge } from "@api/Badges";
import { definePluginSettings } from "@api/Settings";
import { Button } from "@components/Button";
import { FormSwitch } from "@components/FormSwitch";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType, PluginSettingComponentProps } from "@utils/types";
import { ProfileBadge as DiscordProfileBadge } from "@vencord/discord-types";
import { FluxDispatcher, UserProfileStore, UserStore } from "@webpack/common";

type NativeBadgeDefinition = DiscordProfileBadge & {
    kind: "native";
    label: string;
};

type CustomBadgeDefinition = CustomProfileBadge & {
    kind: "custom";
    label: string;
};

type BadgeDefinition = NativeBadgeDefinition | CustomBadgeDefinition;

const SHAPES_AVATAR_BASE = "https://shapes.inc/api/public/avatar";
const getShapesAvatar = (slug: string) => `${SHAPES_AVATAR_BASE}/${slug}`;
const nitroBadgeProps = {
    style: {
        borderRadius: "50%",
        transform: "scale(0.9)"
    }
} as const;

const AVAILABLE_BADGES = [
    { kind: "native", id: "staff", label: "Discord Staff", description: "Discord Staff", icon: "5e74e9b61934fc1f67c65515d1f7e60d", link: "https://discord.com/company" },
    { kind: "native", id: "partner", label: "Partner", description: "Partnered Server Owner", icon: "3f9748e53446a137a052f3454e2de41e", link: "https://discord.com/partners" },
    { kind: "native", id: "hypesquad", label: "HypeSquad Events", description: "HypeSquad Events", icon: "bf01d1073931f921909045f3a39fd264", link: "https://discord.com/hypesquad" },
    { kind: "native", id: "hypesquad_house_1", label: "HypeSquad Bravery", description: "HypeSquad Bravery", icon: "8a88d63823d8a71cd5e390baa45efa02", link: "https://discord.com/settings/hypesquad-online" },
    { kind: "native", id: "hypesquad_house_2", label: "HypeSquad Brilliance", description: "HypeSquad Brilliance", icon: "011940fd013da3f7fb926e4a1cd2e618", link: "https://discord.com/settings/hypesquad-online" },
    { kind: "native", id: "hypesquad_house_3", label: "HypeSquad Balance", description: "HypeSquad Balance", icon: "3aa41de486fa12454c3761e8e223442e", link: "https://discord.com/settings/hypesquad-online" },
    { kind: "native", id: "bug_hunter_level_1", label: "Bug Hunter Level 1", description: "Discord Bug Hunter", icon: "2717692c7dca7289b35297368a940dd0", link: "https://support.discord.com/hc/en-us/articles/360046057772-Discord-Bugs" },
    { kind: "native", id: "bug_hunter_level_2", label: "Bug Hunter Level 2", description: "Discord Bug Hunter", icon: "848f79194d4be5ff5f81505cbd0ce1e6", link: "https://support.discord.com/hc/en-us/articles/360046057772-Discord-Bugs" },
    { kind: "native", id: "active_developer", label: "Active Developer", description: "Active Developer", icon: "6bdc42827a38498929a4920da12695d9", link: "https://support-dev.discord.com/hc/en-us/articles/10113997751447" },
    { kind: "native", id: "verified_developer", label: "Early Verified Bot Developer", description: "Early Verified Bot Developer", icon: "6df5892e0f35b051f8b61eace34f4967" },
    { kind: "native", id: "certified_moderator", label: "Moderator Programs Alumni", description: "Moderator Programs Alumni", icon: "fee1624003e2fee35cb398e125dc479b", link: "https://discord.com/safety" },
    { kind: "native", id: "early_supporter", label: "Early Supporter", description: "Early Supporter", icon: "7060786766c9c840eb3019e725d2b358", link: "https://discord.com/settings/premium" },
    { kind: "native", id: "premium", label: "Nitro", description: "Subscriber", icon: "2ba85e8026a8614b640c2837bcdfe21b", link: "https://discord.com/settings/premium" },
    { kind: "custom", id: "nitro_bronze", key: "seekcord_nitro_bronze", label: "Nitro Bronze", description: "Nitro Bronze", iconSrc: getShapesAvatar("discordnitrobro"), link: "https://shapes.inc/discordnitrobro/faq", position: BadgePosition.START, props: nitroBadgeProps },
    { kind: "custom", id: "nitro_gold", key: "seekcord_nitro_gold", label: "Nitro Gold", description: "Nitro Gold", iconSrc: getShapesAvatar("discordnitrogol"), link: "https://shapes.inc/discordnitrogol/faq", position: BadgePosition.START, props: nitroBadgeProps },
    { kind: "custom", id: "nitro_platinum", key: "seekcord_nitro_platinum", label: "Nitro Platinum", description: "Nitro Platinum", iconSrc: getShapesAvatar("discordnit-2ltv"), link: "https://shapes.inc/discordnit-2ltv/faq", position: BadgePosition.START, props: nitroBadgeProps },
    { kind: "custom", id: "nitro_diamond", key: "seekcord_nitro_diamond", label: "Nitro Diamond", description: "Nitro Diamond", iconSrc: getShapesAvatar("discordnit-q4ns"), link: "https://shapes.inc/discordnit-q4ns/faq", position: BadgePosition.START, props: nitroBadgeProps },
    { kind: "custom", id: "nitro_emerald", key: "seekcord_nitro_emerald", label: "Nitro Emerald", description: "Nitro Emerald", iconSrc: getShapesAvatar("discordnitroeme"), link: "https://shapes.inc/discordnitroeme/faq", position: BadgePosition.START, props: nitroBadgeProps },
    { kind: "custom", id: "nitro_ruby", key: "seekcord_nitro_ruby", label: "Nitro Ruby", description: "Nitro Ruby", iconSrc: getShapesAvatar("discordnitrorub"), link: "https://shapes.inc/discordnitrorub/faq", position: BadgePosition.START, props: nitroBadgeProps },
    { kind: "custom", id: "nitro_opal", key: "seekcord_nitro_opal", label: "Nitro Opal", description: "Nitro Opal", iconSrc: getShapesAvatar("discordnit-dvro"), link: "https://shapes.inc/discordnit-dvro/faq", position: BadgePosition.START, props: nitroBadgeProps }
] as const satisfies readonly BadgeDefinition[];

const badgeOrder = AVAILABLE_BADGES.map(({ id }) => id);

const settings = definePluginSettings({
    replaceNativeBadges: {
        type: OptionType.BOOLEAN,
        description: "Replace your real Discord profile badges. Custom Nitro badges added by this plugin still stay visible.",
        default: true,
        onChange: refreshCurrentUser,
    },
    selectedBadges: {
        type: OptionType.COMPONENT,
        default: [] as string[],
        onChange: refreshCurrentUser,
        component: BadgeSelector
    },
    clearBadges: {
        type: OptionType.COMPONENT,
        component: () => (
            <Button
                size="small"
                onClick={() => {
                    settings.store.selectedBadges = [];
                    refreshCurrentUser();
                }}
            >
                Clear selected badges
            </Button>
        )
    }
});

let originalGetUserProfile: typeof UserProfileStore.getUserProfile | null = null;

function refreshCurrentUser() {
    const user = UserStore.getCurrentUser();
    if (!user) return;

    FluxDispatcher.dispatch({
        type: "USER_UPDATE",
        user
    });
}

function BadgeSelector({ setValue }: PluginSettingComponentProps) {
    const { selectedBadges } = settings.use(["selectedBadges"]);
    const selected = new Set(selectedBadges ?? []);

    return (
        <div>
            {AVAILABLE_BADGES.map((badge, index) => (
                <FormSwitch
                    key={badge.id}
                    title={badge.label}
                    description={badge.description}
                    value={selected.has(badge.id)}
                    hideBorder={index === AVAILABLE_BADGES.length - 1}
                    onChange={enabled => {
                        const next = new Set(selected);

                        if (enabled) next.add(badge.id);
                        else next.delete(badge.id);

                        setValue(badgeOrder.filter(id => next.has(id)));
                    }}
                />
            ))}
        </div>
    );
}

function buildNativeBadges(): DiscordProfileBadge[] {
    const selected = new Set(settings.store.selectedBadges ?? []);

    return AVAILABLE_BADGES
        .filter((badge): badge is NativeBadgeDefinition => badge.kind === "native" && selected.has(badge.id))
        .map(({ kind, label, ...badge }) => badge);
}

function buildCustomBadges(): CustomProfileBadge[] {
    const selected = new Set(settings.store.selectedBadges ?? []);

    return AVAILABLE_BADGES
        .filter((badge): badge is CustomBadgeDefinition => badge.kind === "custom" && selected.has(badge.id))
        .map(({ kind, label, ...badge }) => badge);
}

function getPatchedProfile(userId: string) {
    if (!originalGetUserProfile) return;

    const profile = originalGetUserProfile.call(UserProfileStore, userId);
    const currentUser = UserStore.getCurrentUser();

    if (!profile || !currentUser || userId !== currentUser.id) {
        return profile;
    }

    const fakeBadges = buildNativeBadges();
    const baseBadges = settings.store.replaceNativeBadges ? [] : profile.badges;
    const mergedBadges = [...baseBadges, ...fakeBadges].filter((badge, index, badges) =>
        badges.findIndex(other => other.id === badge.id) === index
    );

    return {
        ...profile,
        badges: mergedBadges
    };
}

export default definePlugin({
    name: "ClientBadges",
    description: "Lets you choose custom local profile badges for your own profile on SeekCord",
    tags: ["Appearance", "Fun"],
    authors: [Devs.Ven],
    settings,
    userProfileBadge: {
        id: "seekcord_client_badges",
        key: "seekcord_client_badges",
        getBadges: ({ userId }) => {
            const currentUser = UserStore.getCurrentUser();
            if (!currentUser || userId !== currentUser.id) return [];
            return buildCustomBadges();
        }
    },

    start() {
        if (!originalGetUserProfile) {
            originalGetUserProfile = UserProfileStore.getUserProfile.bind(UserProfileStore);
        }

        (UserProfileStore as any).getUserProfile = function (userId: string) {
            return getPatchedProfile(userId);
        };

        refreshCurrentUser();
    },

    stop() {
        if (originalGetUserProfile) {
            (UserProfileStore as any).getUserProfile = originalGetUserProfile;
        }

        refreshCurrentUser();
    },

    flux: {
        CONNECTION_OPEN: refreshCurrentUser,
    }
});
