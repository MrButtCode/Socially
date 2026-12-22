export default function Avatar({ user, size = 38 }) {
  const name = user?.fullName || user?.username || '?';
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };
  if (user?.profilePicture) {
    return <img className="av" style={style} src={user.profilePicture} alt="" />;
  }
  return (
    <span className="av av-initials" style={style} aria-hidden="true">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
