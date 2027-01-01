'use client'

/** Community: the menu on the left, one column on the right. The column shows the feed,
 *  a component group, its chat, or the components of one kind. */
import { buttonClasses } from '@marketplace/web-kit/ui/button'
import { useMessages } from '../../../i18n/client'
import { ComposeDialog } from '../compose/compose-dialog'
import { composeTopic } from '../compose/topics'
import { BackButton } from '../forum/community-auth-banner'
import { CommunitySheet } from '../nav/community-sheet'
import { CommunitySidebar } from '../nav/community-sidebar'
import { MembersButton, MembersPanel } from '../nav/member-list'
import { GROUP_CHANNELS } from '../server/channels'
import { ComponentGuidePane } from '../server/component-guide-pane'
import { JoinButton } from '../server/join-button'
import { KindPane } from '../server/kind-pane'
import { type CommunityHubProps, useCommunityHub } from '../server/use-community-hub'
import { CommunityChatPane } from './community-chat-pane'
import { CommunityForumPane } from './community-forum-pane'
import { CommunityTopbar } from './community-topbar'
import { TextTabs } from './text-tabs'

export function CommunityHubClient(props: CommunityHubProps) {
  const h = useCommunityHub(props)
  const group = h.openKind ? null : h.activeComponent
  const kinds = useMessages().catalog.categories
  const reading = h.pane === 'feed' && h.selectedThreadId !== null
  const canPost = h.pane === 'feed' && h.feed.category !== 'announcements'

  /* on a phone the rail only swaps the list beside it, a row in that list closes the menu */
  const keepOpen = () => h.setDrawerOpen(h.drawerOpen)

  const menu = (onClose?: () => void) => (
    <CommunitySidebar
      place={h.place}
      items={props.catalogItems}
      joinedSlugs={h.joinedSlugs}
      openGroup={group}
      channel={h.compChannel}
      onHome={() => {
        h.selectHome()
        keepOpen()
      }}
      onFeed={() => h.selectHome()}
      onAnnouncements={() => h.selectHome('announcements')}
      onKind={(kind) => {
        h.selectKind(kind)
        keepOpen()
      }}
      onBrowse={h.selectKind}
      onGroup={h.selectComponent}
      onChannel={h.selectComponentChannel}
      onClose={onClose}
    />
  )

  return (
    <div className="flex min-h-0 w-full flex-1 overflow-hidden border-t border-border bg-background">
      <div className="hidden h-full w-[300px] shrink-0 border-r border-border lg:block">
        {menu()}
      </div>
      <CommunitySheet
        open={h.drawerOpen}
        closeLabel={h.m.hub.closeMenu}
        onClose={() => h.setDrawerOpen(false)}
      >
        {menu(() => h.setDrawerOpen(false))}
      </CommunitySheet>

      <section aria-label={h.title} className="flex min-h-0 min-w-0 flex-1 flex-col">
        {reading ? null : (
          <CommunityTopbar
            title={h.title}
            channel={group ? h.m.hub.groupTabs[h.compChannel] : undefined}
            isPro={group?.accessTier === 'pro'}
            onOpenDrawer={() => h.setDrawerOpen(true)}
            back={
              group ? (
                <BackButton
                  label={kinds[group.category]}
                  onClick={() => h.selectKind(group.category)}
                />
              ) : undefined
            }
            tabs={
              group ? (
                <TextTabs
                  label={group.name}
                  items={GROUP_CHANNELS.map((key) => ({ key, label: h.m.hub.groupTabs[key] }))}
                  value={h.compChannel}
                  onSelect={h.selectComponentChannel}
                />
              ) : undefined
            }
          >
            {group ? (
              <MembersButton
                open={h.membersOpen}
                onToggle={() => h.setMembersOpen(!h.membersOpen)}
              />
            ) : null}
            {group ? (
              <JoinButton
                joined={h.isJoined(group.slug)}
                onToggle={() => h.toggleJoin(group.slug)}
              />
            ) : null}
            {canPost ? (
              <button
                type="button"
                onClick={() =>
                  h.setCompose({
                    topic: composeTopic(h.feed.category),
                    componentSlug: h.feed.componentSlug,
                  })
                }
                className={buttonClasses({ size: 'sm' })}
              >
                {h.m.newThread}
              </button>
            ) : null}
          </CommunityTopbar>
        )}

        {h.openKind ? (
          <KindPane
            key={h.openKind}
            kind={h.openKind}
            items={props.catalogItems}
            isJoined={h.isJoined}
            onToggleJoin={h.toggleJoin}
            onOpenComponent={h.selectComponent}
          />
        ) : h.pane === 'guide' && group ? (
          <ComponentGuidePane component={group} />
        ) : h.pane === 'chat' ? (
          <CommunityChatPane
            channel={h.chat.activeChannel}
            name={h.title}
            inGroup={Boolean(group)}
            scrollKey={`${h.chat.activeChannel?.id ?? ''}|${group?.name ?? ''}`}
            messages={h.visibleMessages}
            sourceMode={h.sourceMode}
            notice={h.chat.notice}
            problem={h.chat.problem}
            hasOlder={h.chat.hasOlder}
            loadingOlder={h.chat.loadingOlder}
            onLoadOlder={() => void h.chat.loadOlder(group?.slug)}
            loadFailed={h.chat.loadFailed}
            onTurnIntoPost={(body) => h.setCompose({ body, componentSlug: group?.slug })}
            onSend={(body, attachments) => h.chat.sendMessage(body, attachments, group?.slug)}
          />
        ) : (
          <CommunityForumPane
            sourceMode={h.sourceMode}
            feed={h.feed}
            inGroup={Boolean(group)}
            selectedThreadId={h.selectedThreadId}
            items={props.catalogItems}
            onOpenGroup={h.selectComponent}
            onClearGroup={() => h.selectHome()}
            onSelectThread={h.setSelectedThreadId}
          />
        )}
      </section>
      {group && h.membersOpen ? (
        <MembersPanel
          people={h.people}
          joined={h.isJoined(group.slug)}
          onClose={() => h.setMembersOpen(false)}
        />
      ) : null}
      {h.compose ? (
        <ComposeDialog
          sourceMode={h.sourceMode}
          items={props.catalogItems}
          start={h.compose}
          onPublished={h.showPublished}
          onClose={h.closeCompose}
        />
      ) : null}
    </div>
  )
}
