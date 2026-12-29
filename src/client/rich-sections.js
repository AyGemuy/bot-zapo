// Helper section rich (tipe primitive) diporting dari RennZSync/baileys (commit 48315c8), lib/MessageBuilder.
// Lisensi MIT — Copyright (c) 2025 Rajeh Taher/WhiskeySockets, Copyright (c) 2026 rexxhayanasi.
// Dibuat otomatis (scripts/port_sections.mjs); hanya bagian murni tanpa dependensi baileys.

/** Bungkus primitive ke view_model, sama seperti AIRich.newLayout. */
const newLayout = (name, data, extra = {}) => ({
  view_model: {
    [{ RichListItem: "text_content", MultipleResponse: "responses" }[name] ?? (Array.isArray(data) ? "primitives" : "primitive")]: data,
    __typename: `GenAI${name}LayoutViewModel`,
    ...extra
  }
});

export const DividerType = Object.freeze({ DOT: 'DOT', HORIZONTAL_LINE: 'HORIZONTAL_LINE' })

export const dividerSection = ({ dividerType = DividerType.HORIZONTAL_LINE } = {}) =>
    newLayout('Single', {
        divider_type: dividerType,
        __typename: 'GenAIDividerPrimitive'
    })

export const spacerSection = ({ spacing = 1 } = {}) =>
    newLayout('Single', {
        spacing,
        __typename: 'GenAISpacerPrimitive'
    })

const url = (value, fallback) => (value === undefined ? undefined : { url: value, url_fallback: fallback ?? value })

export const imageSection = (url, { fallbackUrl, previewUrl, previewFallbackUrl } = {}) =>
    newLayout('Single', {
        full_image: { url, url_fallback: fallbackUrl ?? '' },
        preview_image: { url: previewUrl ?? url, url_fallback: previewFallbackUrl ?? fallbackUrl ?? '' },
        __typename: 'GenAIImagePrimitive'
    })

export const TaskStatus = Object.freeze({ PENDING: 'PENDING', RUNNING: 'RUNNING', DONE: 'DONE' })

export const taskSection = ({ taskId, title = '', subtitle = '', status = TaskStatus.PENDING }) => {
    if (!taskId) {
        throw new TypeError('taskSection requires taskId, an empty id makes WhatsApp drop the item')
    }
    return newLayout('Single', {
        task_id: String(taskId),
        title,
        subtitle,
        status,
        __typename: 'GenAITaskPrimitive'
    })
}

export const latexSection = (expression, { image, width = 100, height = 100, fontHeight = 83.333333333333, padding = 15 } = {}) =>
    newLayout('Single', {
        latex_expression: expression,
        ...(image
            ? {
                latex_image: { url: image, width, height },
                font_height: fontHeight,
                padding
            }
            : {}),
        __typename: 'GenAILatexUXPrimitive'
    })

export const ThinkingIcon = Object.freeze({ THINKING: 'THINKING', WEB_SEARCH: 'WEB_SEARCH', META_SEARCH: 'META_SEARCH' })

const trimEmpty = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key]
        }
    }
    return object
}

const statusSection = (typename) => (title, { icon = ThinkingIcon.THINKING, inProgress = true, metaSearchApps = [], thoughtDurationSec } = {}) =>
    newLayout('Single', trimEmpty({
        title,
        icon,
        is_in_progress: inProgress,
        meta_search_apps: metaSearchApps,
        thought_duration_sec: thoughtDurationSec === undefined ? undefined : Number(thoughtDurationSec),
        __typename: typename
    }))

export const thinkingSection = statusSection('GenAIBotThinkingStatusPrimitive')

export const progressSection = statusSection('GenAIBotProgressStatusPrimitive')

export const AI_RICH_HTML_PRIMITIVE = 'GenAIaeacdsnwHtmlPrimitive'

export const lockHeight = (height) => {
    const px = Number(height)
    if (!Number.isFinite(px) || px <= 0) {
        throw new TypeError('height must be a positive number of pixels')
    }
    return '<style>html,body{margin:0;padding:0;height:' + px + 'px;max-height:' + px + 'px;overflow:hidden}'
        + '#__wrap{height:' + px + 'px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}</style>'
        + '<script>document.addEventListener("DOMContentLoaded",function(){'
        + 'var w=document.createElement("div");w.id="__wrap";'
        + 'while(document.body.firstChild)w.appendChild(document.body.firstChild);'
        + 'document.body.appendChild(w)});<' + '/script>'
}

export const htmlSection = (html, { trustedSources = [], height, typename = AI_RICH_HTML_PRIMITIVE } = {}) => {
    if (typeof html !== 'string' || html.trim() === '') {
        throw new TypeError('htmlSection requires a non-empty HTML string')
    }
    if (!Array.isArray(trustedSources)) {
        throw new TypeError('htmlSection trustedSources must be an array of strings')
    }
    if (typeof typename !== 'string' || typename.trim() === '') {
        throw new TypeError('htmlSection typename must be a non-empty string')
    }
    return newLayout('Single', {
        payload: height === undefined ? html : lockHeight(height) + html,
        trusted_sources: trustedSources.map(String),
        __typename: typename
    })
}

const fileArtifact = (typename) => (url, { title = '', fileExtension = 'html', fileLength = 0, pageCount, previewImage } = {}) => {
    if (typeof url !== 'string' || url.trim() === '') {
        throw new TypeError('a file section requires a non-empty url')
    }
    return newLayout('Single', trimEmpty({
        title: String(title),
        url,
        file_extension: String(fileExtension).replace(/^\./, ''),
        file_length: Number(fileLength) || 0,
        page_count: pageCount === undefined ? undefined : Number(pageCount) || 0,
        preview_image: previewImage,
        __typename: typename
    }))
}

export const fileSection = fileArtifact('GenAIFilePrimitive')

export const fileLinkSection = fileArtifact('GenAIFileLinkPrimitive')

export const FooterActionType = Object.freeze({
    OPEN_FULL_VIEW: 'OPEN_FULL_VIEW',
    DOWNLOAD_MEDIA: 'DOWNLOAD_MEDIA',
    GENERATE_IMAGE: 'GENERATE_IMAGE',
    CANCEL_REASONING: 'CANCEL_REASONING',
    UPGRADE_TO_SUBS: 'UPGRADE_TO_SUBS',
    COPY_LINK: 'COPY_LINK',
    REMIX_MEDIA: 'REMIX_MEDIA',
    USE_TEMPLATE: 'USE_TEMPLATE'
})

export const footerActionSection = (actionType, { buttonText = '', url } = {}) => {
    if (!Object.values(FooterActionType).includes(actionType)) {
        throw new TypeError('footerActionSection actionType must be one of ' + Object.values(FooterActionType).join(', '))
    }
    return newLayout('Single', {
        cta_text: String(buttonText),
        cta_type: actionType,
        ...(url ? { cta_url: String(url) } : {}),
        __typename: 'GenAIFooterActionPrimitive'
    })
}

const a2uiNode = (component) => (id, extra = {}) => {
    if (typeof id !== 'string' || id.trim() === '') {
        throw new TypeError('every a2ui component needs a non-empty id')
    }
    return trimEmpty({ id, component, ...extra })
}

const a2uiContainer = (component) => (id, children = []) => {
    if (!Array.isArray(children)) {
        throw new TypeError('a2ui container children must be an array of component ids')
    }
    return a2uiNode(component)(id, { children: children.map(String) })
}

export const a2uiRow = a2uiContainer('Row')

const typed = (typename, fields) => trimEmpty({ ...fields, __typename: typename })

export const customSection = (typename, fields = {}, { layout = 'Single' } = {}) => {
    if (typeof typename !== 'string' || !typename) {
        throw new TypeError('customSection needs a __typename, that is the only thing the client dispatches on')
    }
    return newLayout(layout, typed(typename, fields))
}

export const PlaceDetailsItemType = Object.freeze({ PLACE: 'PLACE', MARKETPLACE_LISTING: 'MARKETPLACE_LISTING' })

export const placeItem = ({
    id,
    name,
    description,
    imageUrl,
    itemType = PlaceDetailsItemType.PLACE,
    categoryId,
    categoryName,
    priceLevel,
    openingStatus,
    openingHours,
    rating,
    latitude,
    longitude,
    streetAddress,
    street,
    locality,
    region,
    country,
    postalCode,
    timezone,
    marketplace
} = {}) => typed('GenAIPlaceDetailsItem', {
    id: id === undefined ? undefined : String(id),
    name,
    description,
    image_url: imageUrl,
    item_type: itemType,
    category: categoryId === undefined && categoryName === undefined
        ? undefined
        : typed('GenAIPlaceDetailsItemCategory', { category_id: categoryId, display_name: categoryName }),
    price_level: priceLevel,
    opening_status: openingStatus,
    opening_hours: openingHours?.map(hours => typed('GenAIPlaceDetailsItemOpeningHours', {
        day: hours.day,
        time: hours.time,
        open: hours.open === undefined ? undefined : typed('GenAIPlaceDetailsItemOpeningHoursTime', { time: hours.open }),
        close: hours.close === undefined ? undefined : typed('GenAIPlaceDetailsItemOpeningHoursTime', { time: hours.close })
    })),
    rating: rating === undefined ? undefined : typed('GenAIPlaceDetailsItemRating', { avg_rating: Number(rating) }),
    address: trimEmpty({
        latitude,
        longitude,
        street_address: streetAddress,
        street,
        locality,
        region,
        country,
        postal_code: postalCode,
        timezone
    }),
    marketplace_metadata: marketplace === undefined
        ? undefined
        : typed('GenAIMarketplaceMetadata', {
            price: marketplace.price,
            sale_price: marketplace.salePrice,
            is_unavailable: marketplace.unavailable
        })
})

export const MapQueryStatus = Object.freeze({ FETCHING: 'FETCHING', FETCHED: 'FETCHED', FAILED: 'FAILED' })

export const mapSection = ({ items = [], motivation, staticMapUrl, staticMapDarkUrl, queryStatus = MapQueryStatus.FETCHED } = {}) =>
    newLayout('Single', typed('GenAIMapPrimitive', {
        map_query_status: queryStatus,
        static_map: staticMapUrl === undefined
            ? undefined
            : typed('GenAIMapItemStaticMap', { default_url: staticMapUrl, dark_theme_url: staticMapDarkUrl ?? staticMapUrl }),
        items,
        motivation
    }))

export const locationPermissionSection = (placeholder = '') =>
    newLayout('Single', typed('GenAILocationPermissionPrimitive', { placeholder }))

export const timestampPlaceholderSection = (placeholder = '') =>
    newLayout('Single', typed('GenAITimestampPlaceholderPrimitive', { placeholder }))

export const SportsLeague = Object.freeze({ NFL: 'NFL', EURO: 'EURO', WORLD_CUP: 'WORLD_CUP' })

export const SportsGameStatus = Object.freeze({ SCHEDULED: 'SCHEDULED', LIVE: 'LIVE', FINAL: 'FINAL' })

const sportsTeam = (team = {}) => typed('GenAISportsTeam', {
    name: team.name,
    abbreviation: team.abbreviation,
    country_code: team.countryCode,
    icon: team.icon === undefined ? undefined : typed('GenAISportsTeamIcon', { image: url(team.icon, team.iconFallback) })
})

const sportsRecord = (record) => (record === undefined
    ? undefined
    : typed('GenAISportsTeamRecord', { wins: record.wins, losses: record.losses, ties: record.ties }))

export const sportsSection = ({
    gameId,
    league = SportsLeague.NFL,
    status = SportsGameStatus.SCHEDULED,
    statusDetail,
    startTime,
    venue,
    group,
    groupName,
    homeTeam,
    awayTeam,
    homeScore,
    awayScore,
    homeRecord,
    awayRecord,
    seasonType,
    week,
    contentTypename = 'GenAIAmericanFootballGameContent'
} = {}) => {
    if (!gameId) {
        throw new TypeError('sportsSection requires gameId, the widget is keyed on it')
    }
    return newLayout('Single', typed('GenAISportsWidgetPrimitive', {
        game_id: String(gameId),
        league,
        status,
        status_detail: statusDetail,
        start_time_utc_seconds: startTime === undefined ? undefined : Number(startTime),
        venue: venue === undefined
            ? undefined
            : typed('GenAISportsVenue', { name: venue.name, city: venue.city, state: venue.state, country: venue.country }),
        group: group === undefined && groupName === undefined
            ? undefined
            : typed('GenAISportsGroup', { group_name: groupName ?? group }),
        content: typed(contentTypename, {
            home_team: homeTeam === undefined ? undefined : sportsTeam(homeTeam),
            away_team: awayTeam === undefined ? undefined : sportsTeam(awayTeam),
            home_score: homeScore,
            away_score: awayScore,
            home_record: sportsRecord(homeRecord),
            away_record: sportsRecord(awayRecord),
            season_type: seasonType,
            week
        })
    }))
}

export const videoSection = ({
    postId,
    title,
    url: reelsUrl,
    thumbnailUrl,
    creator,
    avatarUrl,
    contentHash,
    likes,
    comments,
    shares,
    isVerified,
    sourceApp,
    progressiveUrls = [],
    dashManifests = []
} = {}) => newLayout('Single', typed('GenAIVideoPrimitive', {
    post_id: postId === undefined ? undefined : String(postId),
    reels_title: title,
    reels_url: reelsUrl,
    thumbnail_url: thumbnailUrl,
    creator,
    avatar_url: avatarUrl,
    content_hash: contentHash,
    likes_count: likes,
    comments_count: comments,
    shares_count: shares,
    is_verified: isVerified,
    source_app: sourceApp,
    video_delivery_response: typed('GenAIVideoDeliveryResponse', {
        progressive_urls: progressiveUrls.map(value => typed('GenAIProgressiveUrlResponse', { progressive_url: value })),
        dash_manifests: dashManifests.map(value => typed('GenAIDashManifestResponse', { manifest_xml: value }))
    })
}))

export const reminderSection = ({
    reminderId,
    title,
    triggerType,
    triggerTime,
    createTime,
    isDeleted,
    thumbnailUrl,
    fullSizeUrl,
    mediaKey
} = {}) => {
    if (!reminderId) {
        throw new TypeError('reminderSection requires reminderId')
    }
    return newLayout('Single', typed('GenAIReminderPrimitive', {
        reminder_id: String(reminderId),
        title,
        trigger_type: triggerType,
        trigger_time: triggerTime,
        create_time: createTime,
        is_deleted: isDeleted,
        thumbnail_url: thumbnailUrl,
        full_size_url: fullSizeUrl,
        reminder_media_key: mediaKey
    }))
}

export const commentSection = ({
    text,
    url: commentUrl,
    actorName,
    profileImage,
    subtitle,
    likes,
    replies,
    isVerified
} = {}) => newLayout('Single', typed('GenAICommentPrimitive', {
    comment_text: text,
    comment_url: commentUrl,
    actor_name: actorName,
    profile_image: profileImage,
    subtitle,
    likes_count: likes,
    replies_count: replies,
    is_verified: isVerified
}))

export const CompactEntityType = Object.freeze({
    PERSON: 'PERSON',
    PAGE: 'PAGE',
    GROUP: 'GROUP',
    INSTAGRAM_ACCOUNT: 'INSTAGRAM_ACCOUNT',
    CALENDAR_EVENT: 'CALENDAR_EVENT'
})

export const compactEntitySection = ({
    title,
    subtitle,
    secondarySubtitle,
    image,
    entityId,
    entityUrl,
    entityType = CompactEntityType.PERSON,
    actionType,
    isVerified
} = {}) => newLayout('Single', typed('GenAICompactEntityPrimitive', {
    title,
    subtitle,
    secondary_subtitle: secondarySubtitle,
    image,
    entity_id: entityId === undefined ? undefined : String(entityId),
    entity_url: entityUrl,
    entity_type: entityType,
    action_type: actionType,
    is_verified: isVerified
}))

export const ActionListRowType = Object.freeze({ ACTION: 'ACTION', NAVIGATION: 'NAVIGATION' })

export const actionListRow = ({ title, subtitle, action, icon, url: rowUrl, rowType = ActionListRowType.ACTION } = {}) =>
    typed('GenAIActionListRow', {
        title,
        subtitle,
        action,
        icon,
        url: rowUrl,
        row_type: rowType
    })

export const actionListSection = (rows = []) =>
    newLayout('Single', typed('GenAIActionListPrimitive', { rows }))

export const SearchPlannerStepStatus = Object.freeze({
    PLANNED: 'PLANNED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    STOPPED: 'STOPPED'
})

export const plannerStep = ({ title, instruction, status = SearchPlannerStepStatus.PLANNED } = {}) =>
    typed('GenAISearchPlannerStep', {
        title,
        status,
        instruction: instruction === undefined
            ? undefined
            : typed('GenAISearchPlannerInstruction', { text: instruction })
    })

const plannerFields = ({ sources = [], steps = [], queryUrl, queryFavicon, searchEngine, facepileFavicons = [], responseId } = {}) => ({
    response_id: responseId,
    sources,
    steps,
    query_url: queryUrl,
    query_favicon: queryFavicon,
    search_engine: searchEngine,
    facepile_favicons: facepileFavicons
})

export const searchPlannerSection = (options = {}) =>
    newLayout('Single', typed('GenAISearchPlannerStepsPrimitive', plannerFields(options)))

export const searchResultV2Section = (options = {}) =>
    newLayout('Single', typed('GenAISearchResultV2Primitive', plannerFields(options)))

export const plannerSnippetSection = ({ header, currentStep, totalSteps, status = SearchPlannerStepStatus.IN_PROGRESS } = {}) =>
    newLayout('Single', typed('GenAISearchPlannerStepSnippetPrimitive', {
        header,
        current_step: currentStep,
        total_steps: totalSteps,
        status
    }))

export const chainOfThoughtSection = ({ header, subtitle, plannerState, imageArtifacts, text } = {}) =>
    newLayout('Single', typed('GenAIChainOfThoughtStepPrimitive', {
        header,
        subtitle,
        planner_state: plannerState,
        image_artifacts: imageArtifacts,
        markdown_text: text === undefined ? undefined : typed('GenAIChainOfThoughtStepMarkdownText', { text })
    }))

export const searchAdSection = ({ storyId, actorName, actorImageUrl, imageUrl, message } = {}) =>
    newLayout('Single', typed('GenAISearchAdPrimitive', {
        story_id: storyId === undefined ? undefined : String(storyId),
        actor_name: actorName,
        actor_image_url: actorImageUrl,
        image_url: imageUrl,
        message
    }))

export const transparencySection = ({ annotation, signals = [], responseId } = {}) =>
    newLayout('Single', typed('GenAIP13NTransparencyPrimitive', {
        annotation,
        signals: typed('GenAIP13nUiSignals', { signals }),
        response_id: responseId
    }))

export const ProfessionalConsentStatus = Object.freeze({ ALLOWED: 'ALLOWED', NEEDS_CONSENT: 'NEEDS_CONSENT' })

export const professionalConsentSection = ({
    title,
    body,
    status = ProfessionalConsentStatus.NEEDS_CONSENT,
    providerLabel,
    providerIconUrl,
    ctaLabel,
    allowedLabel,
    allowedCtaLabel,
    allowedProviderLabel,
    allowedDescription,
    description,
    primaryLabel,
    secondaryLabel,
    subtitle,
    originalPrompt,
    learnMoreLabel,
    learnMoreUrl
} = {}) => newLayout('Single', typed('GenAIProfessionalConsentPrimitive', {
    title,
    body,
    subtitle,
    description,
    status,
    provider_label: providerLabel,
    provider_icon_url: providerIconUrl,
    cta_label: ctaLabel,
    allowed_label: allowedLabel,
    allowed_cta_label: allowedCtaLabel,
    allowed_provider_label: allowedProviderLabel,
    allowed_description: allowedDescription,
    primary_label: primaryLabel,
    secondary_label: secondaryLabel,
    original_prompt: originalPrompt,
    learn_more_label: learnMoreLabel,
    learn_more_url: learnMoreUrl
}))

export const AccountLinkingIntegration = Object.freeze({
    APPLE_HEALTH: 'APPLE_HEALTH',
    GMAIL: 'GMAIL',
    GOOGLE_CALENDAR: 'GOOGLE_CALENDAR',
    GOOGLE_CONTACTS: 'GOOGLE_CONTACTS',
    GOOGLE_DRIVE: 'GOOGLE_DRIVE',
    GOOGLE_HEALTH_CONNECT: 'GOOGLE_HEALTH_CONNECT',
    OUTLOOK_CALENDAR: 'OUTLOOK_CALENDAR',
    OUTLOOK_CONTACTS: 'OUTLOOK_CONTACTS',
    OUTLOOK_MAIL: 'OUTLOOK_MAIL'
})

export const AccountLinkingStatus = Object.freeze({ INITIATED: 'INITIATED', LINKED: 'LINKED', UNLINKED: 'UNLINKED' })

export const accountLinkingSection = ({
    title,
    subtitle,
    imageUrl,
    ctaLabel,
    ctaUrl,
    originalPrompt,
    integrationType = AccountLinkingIntegration.GOOGLE_CALENDAR,
    integrationStatus = AccountLinkingStatus.UNLINKED,
    integrationId,
    apps
} = {}) => newLayout('Single', typed('GenAI3PAccountLinkingUpsellPrimitive', {
    title,
    subtitle,
    image_url: imageUrl,
    cta_label: ctaLabel,
    cta_url: ctaUrl,
    original_prompt: originalPrompt,
    integration_type: integrationType,
    integration_status: integrationStatus,
    integration_id: integrationId === undefined ? undefined : String(integrationId),
    bottomsheet: apps === undefined ? undefined : typed('GenAI3PAccountLinkingBottomsheet', { apps })
}))

export const WidgetCtaKind = Object.freeze({ CONFIRM: 'CONFIRM', CANCEL: 'CANCEL', OTHER: 'OTHER' })

export const WidgetCtaState = Object.freeze({ PENDING: 'PENDING', CONFIRMED: 'CONFIRMED', CANCELLED: 'CANCELLED' })

export const calendarWidgetSection = ({ title, iconUrls = [], sections = [], ctas = [], toast } = {}) =>
    newLayout('Single', typed('GenAI3PExtWidgetPrimitive', {
        header: typed('GenAI3PExtWidgetStandardHeader', { title, leading_items: iconUrls }),
        sections: sections.map(section => typed('GenAI3PExtCalendarDateSection', {
            date: section.date,
            events: typed('GenAI3PExtCalendarEventList', { events: section.events ?? [] })
        })),
        ctas: ctas.map(cta => typed('GenAI3PExtWidgetCTA', {
            label: cta.label,
            kind: cta.kind ?? WidgetCtaKind.CONFIRM,
            state: cta.state ?? WidgetCtaState.PENDING,
            tool_call_id: cta.toolCallId,
            tool_name: cta.toolName,
            analytics_action: cta.analyticsAction
        })),
        toast: toast === undefined ? undefined : typed('GenAI3PExtWidgetToast', { label: toast })
    }))

export const chainingSuggestionSection = ({ promptText, title, imageUri, externalConversationId, topic, cardId } = {}) =>
    newLayout('Single', typed('GenAIChainingSuggestionPrimitive', {
        prompt_text: promptText,
        title,
        image_uri: imageUri,
        external_conversation_id: externalConversationId,
        topic,
        card_id: cardId
    }))

export const ImageAssetQueryStatus = Object.freeze({ FETCHING: 'FETCHING', FETCHED: 'FETCHED', FAILED: 'FAILED' })

export const FollowUpSuggestionCategory = Object.freeze({
    ADD: 'ADD',
    ANIMATE: 'ANIMATE',
    FRAME: 'FRAME',
    LIGHT: 'LIGHT',
    OTHER: 'OTHER',
    RETOUCH: 'RETOUCH',
    SCENE: 'SCENE',
    STYLE: 'STYLE'
})

export const mediaItem = ({
    previewUrl,
    fullUrl,
    darkPreviewUrl,
    darkFullUrl,
    source,
    contentHash,
    assetQueryStatus = ImageAssetQueryStatus.FETCHED,
    followUpPills = []
} = {}) => typed('GenAIMediaItem', {
    preview_image: url(previewUrl),
    full_image: url(fullUrl),
    dark_mode_preview_image: url(darkPreviewUrl),
    dark_mode_full_image: url(darkFullUrl),
    source,
    content_hash: contentHash,
    asset_query_status: assetQueryStatus,
    follow_up_pills: followUpPills.map(pill => typed('GenAIFollowUpSuggestionPillPrimitive', {
        prompt_text: typeof pill === 'string' ? pill : pill.promptText,
        category: typeof pill === 'string' ? FollowUpSuggestionCategory.OTHER : pill.category ?? FollowUpSuggestionCategory.OTHER
    }))
})

export const mediaGridSection = (items = []) => newLayout('Grid', items)

export const contextualSourcesSection = (sources = []) =>
    newLayout('Single', typed('GenAIContextualSourcesViewModel', {
        contextual_sources: sources.map(source => trimEmpty({
            uri: source.uri ?? source.url,
            display_name: source.displayName ?? source.title,
            favicon_uri: source.favicon
        }))
    }))

export const ThreadSurfingEntityType = Object.freeze({
    CELEBRITY: 'CELEBRITY',
    INFO_TERM: 'INFO_TERM',
    MOVIE: 'MOVIE',
    RESTAURANT: 'RESTAURANT',
    SPORTS_TEAM: 'SPORTS_TEAM',
    TV_SHOWS: 'TV_SHOWS'
})

export const threadSurfingItem = ({ entity, entityType = ThreadSurfingEntityType.INFO_TERM, prompts = [] } = {}) =>
    typed('GenAIThreadSurfingItem', {
        entity,
        entity_type: entityType,
        prompts: prompts.map((prompt, index) => typed('GenAIThreadSurfingPrompt', {
            prompt: typeof prompt === 'string' ? prompt : prompt.prompt,
            prompt_id: typeof prompt === 'string' ? String(index) : String(prompt.promptId ?? index)
        }))
    })

export const socialEntityItem = ({ entityId, name, fullName, pictureUrl, entityUrl, entityType, isVerified } = {}) =>
    typed('GenAISocialEntityItem', {
        entity_id: entityId === undefined ? undefined : String(entityId),
        entity_name: name,
        entity_full_name: fullName,
        entity_picture_url: pictureUrl,
        entity_url: entityUrl,
        entity_type: entityType,
        is_verified: isVerified
    })

export const placeEntityItem = ({ placeId, name, imageUrl, motivation } = {}) =>
    typed('GenAIPlaceEntityItem', {
        place_id: placeId === undefined ? undefined : String(placeId),
        name,
        image_url: imageUrl,
        motivation
    })

export const ProductSourceType = Object.freeze({ CATALOG: 'CATALOG', MARKETPLACE: 'MARKETPLACE' })

export const productEntityItem = ({
    productId,
    title,
    productUrl,
    imageUrl,
    additionalImages = [],
    price,
    salePrice,
    brand,
    sourceType = ProductSourceType.CATALOG,
    isUnavailable,
    adTrackingCode
} = {}) => typed('GenAIProductEntityItem', {
    product_id: productId === undefined ? undefined : String(productId),
    title,
    product_url: productUrl,
    image: url(imageUrl),
    additional_images: additionalImages.map(value => url(value)),
    price,
    sale_price: salePrice,
    brand,
    source_type: sourceType,
    is_unavailable: isUnavailable,
    ad_tracking_code: adTrackingCode
})

export const sideBySideSurveyItem = ({
    surveyId,
    threadId,
    botId,
    responseOtid,
    responseTimestampMs,
    simonSessionFbid,
    tessaSessionFbid,
    testArmName
} = {}) => typed('GenAISideBySideSurveyItem', {
    survey_id: surveyId === undefined ? undefined : String(surveyId),
    thread_id: threadId === undefined ? undefined : String(threadId),
    bot_id: botId === undefined ? undefined : String(botId),
    response_otid: responseOtid,
    response_timestamp_ms: responseTimestampMs,
    simon_session_fbid: simonSessionFbid,
    tessa_session_fbid: tessaSessionFbid,
    test_arm_name: testArmName
})

export const MultipleResponseLayoutType = Object.freeze({ IN_THREAD: 'IN_THREAD', BOTTOM_SHEET: 'BOTTOM_SHEET' })

const layoutSection = (name, data, viewModelFields = {}) => {
    const section = newLayout(name, data)
    Object.assign(section.view_model, trimEmpty({ ...viewModelFields }))
    return section
}

export const multipleResponseSection = (responses = [], { layoutType = MultipleResponseLayoutType.IN_THREAD, survey } = {}) =>
    layoutSection('MultipleResponse', responses, { layout_type: layoutType, survey_metadata: survey })

export const bloomCardSection = (primitives = []) => newLayout('IGSuggestedBloomCard', primitives)

export const AddonActionAlignment = Object.freeze({ START: 'START', END: 'END' })

export const AddonActionType = Object.freeze({
    COPY_TO_CLIPBOARD: 'COPY_TO_CLIPBOARD',
    SEND_TO_CHAT: 'SEND_TO_CHAT',
    FOLLOW_UP_PROMPT: 'FOLLOW_UP_PROMPT'
})

const ADDON_ACTION_UNSUPPORTED_PRIMITIVES = Object.freeze(['GenAIFooterActionPrimitive'])

export const addonActionSection = (primitives = [], { actionType, alignment = AddonActionAlignment.END } = {}) => {
    if (!Object.values(AddonActionType).includes(actionType)) {
        throw new TypeError('addonActionSection actionType must be one of ' + Object.values(AddonActionType).join(', '))
    }
    if (!Array.isArray(primitives) || primitives.length === 0) {
        throw new TypeError('addonActionSection needs at least one overlay button primitive; an empty AddonAction overlay force-closes the recipient')
    }
    for (const primitive of primitives) {
        if (primitive && ADDON_ACTION_UNSUPPORTED_PRIMITIVES.includes(primitive.__typename)) {
            throw new TypeError('addonActionSection cannot render ' + primitive.__typename + '; AddonAction is an overlay whose buttons need a label or icon, and this primitive leaves the button empty so the recipient force-closes. Forward a real Meta AI AddonAction with forwardRichResponse instead of synthesizing one')
        }
    }
    return layoutSection('AddonAction', primitives, { addon_action_type: actionType, addon_action_alignment: alignment })
}

export const quotaUpsellSection = ({ title, body, bodyLine1, bodyLine2, meterUsageType, benefitType, buttons = [] } = {}) =>
    newLayout('Single', typed('GenAIMetaSubsQuotaUpsellPrimitive', {
        title,
        body,
        body_line1: bodyLine1,
        body_line2: bodyLine2,
        meter_usage_type: meterUsageType,
        benefit_type: benefitType,
        buttons: buttons.length ? buttons : undefined
    }))

export const quizQuestion = ({ question, options = [], correctIndices = [], explanation, hints = [] } = {}) =>
    typed('GenAIQuizQuestion', {
        question,
        options: options.length ? options : undefined,
        correct_indices: correctIndices.length ? correctIndices : undefined,
        explanation,
        hints: hints.length ? hints : undefined
    })

export const quizSection = ({ title, subject, questions = [] } = {}) =>
    newLayout('Single', typed('GenAIQuizPrimitive', {
        title,
        subject,
        questions: questions.map(question => (question && question.__typename ? question : quizQuestion(question)))
    }))

export const actionGroupButton = ({ actionId, clientActionId, label, deeplink, deeplinkUrl, androidDeeplinkUrl } = {}) =>
    typed('GenAIActionButton', {
        action_id: actionId,
        client_action_id: clientActionId,
        label,
        deeplink,
        deeplink_url: deeplinkUrl,
        android_deeplink_url: androidDeeplinkUrl
    })

export const actionGroupSection = ({ groupId, recommendedActionId, buttons = [] } = {}) =>
    newLayout('Single', typed('GenAIActionGroupPrimitive', {
        group_id: groupId,
        recommended_action_id: recommendedActionId,
        buttons: buttons.map(button => (button && button.__typename ? button : actionGroupButton(button)))
    }))

export const fusedComparisonRow = ({ label, cells = [] } = {}) =>
    typed('GenAIFusedComparisonRow', {
        label,
        cells: cells.length ? cells : undefined
    })

export const fusedComparisonCta = ({ label, uri } = {}) =>
    typed('GenAIFusedComparisonCTA', { label, uri })

export const fusedComparisonColumn = ({ productId, title, productUrl, merchant, image, price, originalPrice, cta } = {}) =>
    typed('GenAIFusedComparisonColumn', {
        product_id: productId === undefined ? undefined : String(productId),
        title,
        product_url: productUrl,
        merchant,
        image,
        price,
        original_price: originalPrice,
        cta: cta && cta.__typename ? cta : cta ? fusedComparisonCta(cta) : undefined
    })

export const fusedComparisonSection = ({ columns = [], rows = [], labelColumnIndex, pinLabelColumn } = {}) =>
    newLayout('Single', typed('GenAIFusedComparisonTablePrimitive', {
        columns: columns.map(column => (column && column.__typename ? column : fusedComparisonColumn(column))),
        rows: rows.map(row => (row && row.__typename ? row : fusedComparisonRow(row))),
        label_column_index: labelColumnIndex,
        pin_label_column: pinLabelColumn
    }))
