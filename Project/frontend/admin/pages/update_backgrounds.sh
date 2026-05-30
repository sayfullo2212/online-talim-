#!/bin/bash

# Color mapping array - pattern:gradient pairs
update_file() {
    local file=$1
    local gradient=$2
    
    # Get first class that looks like a page wrapper from first 20 lines
    local selector=$(head -20 "$file" | grep -E '^\.[a-z-]+' | grep -E 'page|container|wrapper' | head -1 | sed 's/[[:space:]]*{.*//{/')
    
    if [ -z "$selector" ]; then
        echo "SKIP: $file (no page wrapper found)"
        return 1
    fi
    
    # Check if background already there
    if head -20 "$file" | grep -q "background:"; then
        echo "SKIP: $file (background exists)"
        return 1
    fi
    
    # Use sed to insert background after the opening brace
    sed -i.bak "s/$selector/$selector\n  background: $gradient;/" "$file"
    rm -f "$file.bak"
    
    echo "✓ $file"
    return 0
}

# Define gradients for each category
DEFAULT="linear-gradient(135deg, rgba(60, 60, 80, .5) 0%, rgba(40, 40, 60, .4) 100%)"

# Process all files
for cssfile in *.css; do
    case "$cssfile" in
        # Deep Blue - Admin
        admin.css|users.css|roles.css|superadmin.css|security.css|settings.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
            ;;
        # Teal - Courses
        courses-list.css|courses-stats.css|subjects.css|library.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(15, 80, 120, .5) 0%, rgba(25, 100, 140, .4) 100%)"
            ;;
        # Ocean Blue - Dashboard/Students
        dashboard.css|overview.css|personal-activity.css|statistics.css|student-dashboard.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(20, 60, 110, .5) 0%, rgba(30, 80, 130, .4) 100%)"
            ;;
        # Emerald - Course materials
        course-materials.css|course-docs.css|course-videos.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(30, 100, 80, .5) 0%, rgba(20, 80, 60, .4) 100%)"
            ;;
        # Purple - Chat/Teacher
        chat-ai.css|chat-groups.css|chat-simple.css|teacher-dashboard.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(80, 40, 120, .5) 0%, rgba(60, 30, 100, .4) 100%)"
            ;;
        # Rose - Notifications
        notif-*.css|forum.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(120, 40, 80, .5) 0%, rgba(100, 30, 60, .4) 100%)"
            ;;
        # Gold - Certificates
        cert-*.css|gamification.css)
            update_file "$cssfile" "linear-gradient(135deg, rgba(140, 100, 30, .5) 0%, rgba(120, 80, 0, .4) 100%)"
            ;;
        # Slate - Default (logs, tests, etc.)
        *)
            update_file "$cssfile" "$DEFAULT"
            ;;
    esac
done
