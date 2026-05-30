#!/bin/bash

# Mapping of filename patterns to gradients
declare -A gradients=(
    [admin]="linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
    [users]="linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
    [roles]="linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
    [superadmin]="linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
    [security]="linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
    [settings]="linear-gradient(135deg, rgba(25, 50, 130, .5) 0%, rgba(50, 30, 100, .4) 100%)"
    
    [courses-list]="linear-gradient(135deg, rgba(15, 80, 120, .5) 0%, rgba(25, 100, 140, .4) 100%)"
    [courses-stats]="linear-gradient(135deg, rgba(15, 80, 120, .5) 0%, rgba(25, 100, 140, .4) 100%)"
    [subjects]="linear-gradient(135deg, rgba(15, 80, 120, .5) 0%, rgba(25, 100, 140, .4) 100%)"
    [library]="linear-gradient(135deg, rgba(15, 80, 120, .5) 0%, rgba(25, 100, 140, .4) 100%)"
    
    [dashboard]="linear-gradient(135deg, rgba(20, 60, 110, .5) 0%, rgba(30, 80, 130, .4) 100%)"
    [overview]="linear-gradient(135deg, rgba(20, 60, 110, .5) 0%, rgba(30, 80, 130, .4) 100%)"
    [personal-activity]="linear-gradient(135deg, rgba(20, 60, 110, .5) 0%, rgba(30, 80, 130, .4) 100%)"
    [statistics]="linear-gradient(135deg, rgba(20, 60, 110, .5) 0%, rgba(30, 80, 130, .4) 100%)"
    [student-dashboard]="linear-gradient(135deg, rgba(30, 100, 80, .5) 0%, rgba(20, 80, 60, .4) 100%)"
    
    [course-materials]="linear-gradient(135deg, rgba(30, 100, 80, .5) 0%, rgba(20, 80, 60, .4) 100%)"
    [course-docs]="linear-gradient(135deg, rgba(30, 100, 80, .5) 0%, rgba(20, 80, 60, .4) 100%)"
    [course-videos]="linear-gradient(135deg, rgba(30, 100, 80, .5) 0%, rgba(20, 80, 60, .4) 100%)"
    
    [chat-ai]="linear-gradient(135deg, rgba(80, 40, 120, .5) 0%, rgba(60, 30, 100, .4) 100%)"
    [chat-groups]="linear-gradient(135deg, rgba(80, 40, 120, .5) 0%, rgba(60, 30, 100, .4) 100%)"
    [chat-simple]="linear-gradient(135deg, rgba(80, 40, 120, .5) 0%, rgba(60, 30, 100, .4) 100%)"
    [teacher-dashboard]="linear-gradient(135deg, rgba(80, 40, 120, .5) 0%, rgba(60, 30, 100, .4) 100%)"
    
    [notif]="linear-gradient(135deg, rgba(120, 40, 80, .5) 0%, rgba(100, 30, 60, .4) 100%)"
    [forum]="linear-gradient(135deg, rgba(120, 40, 80, .5) 0%, rgba(100, 30, 60, .4) 100%)"
    
    [cert]="linear-gradient(135deg, rgba(140, 100, 30, .5) 0%, rgba(120, 80, 0, .4) 100%)"
    [gamification]="linear-gradient(135deg, rgba(140, 100, 30, .5) 0%, rgba(120, 80, 0, .4) 100%)"
)

# Default gradient for others
DEFAULT_GRADIENT="linear-gradient(135deg, rgba(60, 60, 80, .5) 0%, rgba(40, 40, 60, .4) 100%)"

# Process all CSS files
for cssfile in *.css; do
    filename="${cssfile%.css}"
    
    # Skip files already updated (admin, dashboard were done)
    if [[ "$filename" == "admin" ]] || [[ "$filename" == "dashboard" ]]; then
        echo "SKIP: $cssfile (already updated)"
        continue
    fi
    
    # Find matching gradient
    gradient=$DEFAULT_GRADIENT
    for pattern in "${!gradients[@]}"; do
        if [[ "$filename" == *"$pattern"* ]]; then
            gradient="${gradients[$pattern]}"
            break
        fi
    done
    
    # Find the page wrapper class in the first 30 lines
    page_class=$(head -30 "$cssfile" | grep -oP '^\.\K\w+(?=\s*\{)' | head -1)
    page_class=".$page_class"
    
    if [ -z "$page_class" ] || [ "$page_class" == "." ]; then
        echo "SKIP: $cssfile (could not find page class)"
        continue
    fi
    
    # Check if background already exists
    if grep -q "background:" "$cssfile" | head -5; then
        echo "SKIP: $cssfile (background already defined)"
        continue
    fi
    
    # Add the background property
    sed -i "0,/$page_class[[:space:]]*{/s/$page_class[[:space:]]*{/$page_class {\n  background: $gradient;/" "$cssfile"
    echo "✓ $cssfile"
done
