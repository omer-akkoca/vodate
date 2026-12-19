import {
  toBlockedUser,
  toConversation,
  toConversationDetails,
  toMessage,
  toThread,
} from "../mappers";

const user = { user_id: "u", username: "ada", avatar_url: null };
const mappedUser = { userId: "u", username: "ada", avatarUrl: null };

describe("message mappers", () => {
  it("maps every row to the app model", () => {
    expect(
      toConversation({
        ...user,
        conversation_id: "c",
        is_pending: true,
        last_message: "hi",
        last_message_is_mine: true,
        last_message_at: "t",
        unread_count: 2,
      }),
    ).toEqual({
      ...mappedUser,
      id: "c",
      isPending: true,
      lastMessage: "hi",
      isLastMessageMine: true,
      lastMessageAt: "t",
      unreadCount: 2,
    });
    expect(
      toThread({ ...user, conversation_id: null, viewer_state: "new" }),
    ).toEqual({ ...mappedUser, conversationId: null, viewerState: "new" });
    expect(
      toMessage({ id: "m", body: "hi", is_mine: false, created_at: "t" }),
    ).toEqual({ id: "m", body: "hi", isMine: false, createdAt: "t" });
    expect(toBlockedUser(user)).toEqual(mappedUser);
  });

  it("maps conversation details, keeping missing percentages as null", () => {
    const category = {
      slug: "sport",
      name: "Spor",
      emoji: null,
      common: 0,
      same: 0,
      pct: null,
    };
    expect(
      toConversationDetails({
        ...user,
        display_name: null,
        overall_pct: null,
        total_common: 0,
        category_stats: [category],
      }),
    ).toEqual({
      ...mappedUser,
      displayName: null,
      overallPct: null,
      totalCommon: 0,
      categories: [category],
    });
  });
});
