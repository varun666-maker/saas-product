import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
    gap: 28,
  },
  markReadBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
  },
  markReadText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '700',
  },
  groupBlock: {
    gap: 12,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginLeft: 4,
  },
  groupList: {
    gap: 10,
  },
  notiCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFF',
    gap: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  notiCardUnread: {
    backgroundColor: '#F8FAFF',
    borderColor: '#DBEAFE',
  },
  unreadBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#2563EB',
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notiInfo: {
    flex: 1,
    gap: 5,
  },
  notiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  notiTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569',
    flex: 1,
  },
  notiTitleUnread: {
    color: '#0F172A',
    fontWeight: '800',
  },
  notiTime: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    flexShrink: 0,
  },
  notiBody: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    fontWeight: '400',
  },
  emptyFooter: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  footerText: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '600',
  },
});
