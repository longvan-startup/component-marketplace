'use client'

/**
 * Reddit-meets-Discord Luva UI Community Hub:
 * - Far-left rail shows Luva UI Home + ONLY component groups the user joined + `+` Explore,
 * - Default landing is the Reddit-style Community Feed with Join buttons on posts/details,
 * - Clicking any joined/preview component opens its Discord workspace (#instructions, Forum, #quick-chat).
 */
import { ComponentGuidePane } from '../server/component-guide-pane'
import { ComponentServerRail } from '../server/component-server-rail'
import { ExploreGroupsPane } from '../server/explore-groups-pane'
import { PopularGroupsRail } from '../server/popular-groups-rail'
import { type CommunityHubProps, useCommunityHub } from '../server/use-community-hub'
import { CommunityChatPane } from './community-chat-pane'
import { CommunityForumPane } from './community-forum-pane'
import { CommunityInfoRail } from './community-info-rail'
import { CommunitySheet } from './community-sheet'
import { CommunitySidebar } from './community-sidebar'
import { CommunityTopbar } from './community-topbar'

export type { CommunityHubProps }

export function CommunityHubClient(props: CommunityHubProps) {
  const h = useCommunityHub(props)
  const isHomeFeed = !h.exploreOpen && !h.activeComponent && h.mode === 'forum'
  const hasMemberRail = !h.exploreOpen && (Boolean(h.activeComponent) || h.mode === 'chat')

  const renderNavPair = (mobile: boolean) => (
    <div className="flex h-full min-w-0">
      <ComponentServerRail
        items={props.catalogItems}
        joinedSlugs={h.joinedSlugs}
        activeServerSlug={h.serverSlug}
        exploreActive={h.exploreOpen}
        onSelectHome={h.selectHome}
        onSelectComponent={h.selectComponent}
        onOpenExplore={h.openExplore}
      />
      <CommunitySidebar
        activeComponent={h.exploreOpen ? null : h.activeComponent}
        componentChannel={h.compChannel}
        view={h.view}
        exploreActive={h.exploreOpen}
        onSelectForum={h.selectHomeForum}
        onSelectComponentChannel={h.selectComponentChannel}
        onCloseMobile={mobile ? () => h.setDrawerOpen(false) : undefined}
      />
    </div>
  )

  return (
    <div className="relative flex min-h-0 w-full flex-1 overflow-hidden border-t border-border/80 bg-background">
      <div className="hidden h-full w-[312px] shrink-0 border-r border-border/80 lg:block">
        {renderNavPair(false)}
      </div>

      <CommunitySheet
        open={h.drawerOpen}
        side="left"
        hiddenAbove="lg"
        closeLabel={h.m.hub.closeChannels}
        onClose={() => h.setDrawerOpen(false)}
      >
        {renderNavPair(true)}
      </CommunitySheet>

      <section aria-label={h.topTitle} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <CommunityTopbar
          kind={h.stageKind}
          title={h.topTitle}
          description={h.topDescription}
          onlineCount={
            !h.exploreOpen && !h.activeComponent && h.mode === 'chat'
              ? h.chat.activeChannel?.onlineCount
              : undefined
          }
          showInfoToggle={hasMemberRail}
          desktopInfoOpen={h.desktopInfoOpen}
          mobileInfoOpen={h.mobileInfoOpen}
          onOpenDrawer={() => h.setDrawerOpen(true)}
          onToggleDesktopInfo={() => h.setDesktopInfoOpen((v) => !v)}
          onToggleMobileInfo={() => h.setMobileInfoOpen((v) => !v)}
        />

        {h.exploreOpen ? (
          <ExploreGroupsPane
            items={props.catalogItems}
            isJoined={h.isJoined}
            onToggleJoin={h.toggleJoin}
            onOpenComponent={h.selectComponent}
          />
        ) : h.activeComponent && h.compChannel === 'guide' ? (
          <ComponentGuidePane
            component={h.activeComponent}
            joined={h.isJoined(h.activeComponent.slug)}
            onToggleJoin={() => {
              if (h.activeComponent) h.toggleJoin(h.activeComponent.slug)
            }}
            onJumpChannel={h.selectComponentChannel}
          />
        ) : h.stageKind === 'chat' ? (
          <CommunityChatPane
            channel={h.chat.activeChannel}
            componentName={h.activeComponent?.name}
            messages={h.visibleMessages}
            sourceMode={h.sourceMode}
            notice={h.chat.notice}
            problem={h.chat.problem}
            hasOlder={h.chat.hasOlder}
            loadingOlder={h.chat.loadingOlder}
            onLoadOlder={() => void h.chat.loadOlder(h.activeComponent?.slug)}
            loadFailed={h.chat.loadFailed}
            onSend={(body) => h.chat.sendMessage(body, h.activeComponent?.slug)}
            onSwitchToForum={() =>
              h.activeComponent ? h.selectComponentChannel('help') : h.selectHomeForum('all')
            }
          />
        ) : (
          <CommunityForumPane
            sourceMode={h.sourceMode}
            threads={h.feed.visible}
            upvotedIds={h.feed.upvotedIds}
            loading={h.feed.loading}
            loadingMore={h.feed.loadingMore}
            hasMore={h.feed.hasMore}
            remainingCount={h.feed.remainingCount}
            loadFailed={h.feed.loadFailed}
            moreFailed={h.feed.moreFailed}
            problem={h.feed.problem}
            category={h.feed.category}
            query={h.feed.query}
            sort={h.feed.sort}
            componentSlug={h.feed.componentSlug}
            scopedToComponent={Boolean(h.activeComponent)}
            selectedThreadId={h.selectedThreadId}
            isJoined={h.isJoined}
            onToggleJoin={h.toggleJoin}
            onOpenCommunity={h.selectComponent}
            onCategory={h.feed.setCategory}
            onQuery={h.feed.setQuery}
            onSort={h.feed.setSort}
            onClearComponent={h.selectHome}
            onReload={() => void h.feed.reload()}
            onLoadMore={() => void h.feed.loadMore()}
            onToggleUpvote={(id) => void h.feed.toggleUpvote(id)}
            onSelectThread={h.setSelectedThreadId}
            onThreadChange={h.feed.patchThread}
          />
        )}
      </section>

      {isHomeFeed ? (
        <div className="hidden w-[280px] shrink-0 xl:block">
          <PopularGroupsRail
            items={props.catalogItems}
            threads={h.feed.visible}
            isJoined={h.isJoined}
            onToggleJoin={h.toggleJoin}
            onOpenComponent={h.selectComponent}
            onOpenExplore={h.openExplore}
          />
        </div>
      ) : hasMemberRail && h.desktopInfoOpen ? (
        <div className="hidden w-[264px] shrink-0 xl:block">
          <CommunityInfoRail messages={h.visibleMessages} threads={h.feed.visible} />
        </div>
      ) : null}

      <CommunitySheet
        open={hasMemberRail && h.mobileInfoOpen}
        side="right"
        hiddenAbove="xl"
        closeLabel={h.m.hub.toggleInfo}
        onClose={() => h.setMobileInfoOpen(false)}
      >
        <CommunityInfoRail messages={h.visibleMessages} threads={h.feed.visible} />
      </CommunitySheet>
    </div>
  )
}
